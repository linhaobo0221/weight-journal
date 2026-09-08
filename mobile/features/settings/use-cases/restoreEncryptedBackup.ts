import { randomUUID } from 'expo-crypto';
import { decryptBackupData } from '@/features/settings/api/backupCrypto';
import {
  throwIfBackupCancelled,
  waitForBackupForeground,
  waitForBackupIdle,
} from '@/features/settings/api/backupScheduling';
import {
  parseRestoreSnapshot,
  validateRestoreSnapshot,
} from '@/features/settings/api/restoreSnapshot';
import { commitRestoreBackup } from '@/features/settings/api/restoreStorage';
import { BackupError, type BackupSnapshot } from '@/features/settings/model/backupData';
import { type PreparedRestore, RestoreError } from '@/features/settings/model/restoreBackup';

export async function verifyRestorePassword({
  envelope,
  password,
  signal,
}: Readonly<{
  envelope: Uint8Array;
  password: string;
  signal: AbortSignal;
}>): Promise<BackupSnapshot> {
  let plaintext: Uint8Array;

  try {
    plaintext = await decryptBackupData({ envelope, password, signal });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }

    // 认证后才检查压缩格式；这类损坏不能让用户反复重试口令。
    if (error instanceof BackupError) {
      throw new RestoreError('image');
    }

    // GCM 认证失败不能区分口令错误与密文破坏，不把未经认证的内容当数据解析。
    throw new RestoreError('password');
  }

  try {
    throwIfBackupCancelled(signal);

    return await parseRestoreSnapshot({ plaintext, signal });
  } finally {
    plaintext.fill(0);
  }
}

export async function validateRestoreBackup({
  snapshot,
  signal,
}: Readonly<{ snapshot: BackupSnapshot; signal: AbortSignal }>): Promise<BackupSnapshot> {
  return validateRestoreSnapshot({ value: snapshot, signal });
}

/** 第二步完成记录还原准备；真正持久化在第三步的同一个事务中。 */
export async function prepareRestoreRecords({
  snapshot,
  signal,
}: Readonly<{ snapshot: BackupSnapshot; signal: AbortSignal }>): Promise<PreparedRestore> {
  const records: PreparedRestore['records'][number][] = [];

  for (let offset = 0; offset < snapshot.records.length; offset += 64) {
    await waitForBackupIdle(signal);

    for (const record of snapshot.records.slice(offset, offset + 64)) {
      records.push({ ...record, mutationId: randomUUID() });
    }
  }

  throwIfBackupCancelled(signal);

  return { settings: snapshot.settings, records };
}

type RestoreInput = Readonly<{
  snapshot: BackupSnapshot;
  signal: AbortSignal;
  onProgress: (completedSteps: number) => void;
  onCommitStarted: (prepared: PreparedRestore) => void;
  onCommitted: () => void;
}>;

/** 三段真实工作与各自的前台最短展示并行，COMMIT 以后不再接受取消。 */
export async function restoreEncryptedBackup({
  snapshot,
  signal,
  onProgress,
  onCommitStarted,
  onCommitted,
}: RestoreInput): Promise<void> {
  await waitForBackupForeground({ signal });

  const [validated] = await Promise.all([
    validateRestoreBackup({ snapshot, signal }),
    waitForBackupForeground({ signal, durationMs: 2_000 }),
  ]);

  await waitForBackupForeground({ signal });
  onProgress(1);

  const [prepared] = await Promise.all([
    prepareRestoreRecords({ snapshot: validated, signal }),
    waitForBackupForeground({ signal, durationMs: 2_000 }),
  ]);

  await waitForBackupForeground({ signal });
  onProgress(2);
  onCommitStarted(prepared);

  const commit = commitRestoreBackup(prepared).then(onCommitted);

  // 等待双方 settle 后才返回，不能让计时器取消先于不可撤回的提交结果结束会话。
  const [commitResult, displayResult] = await Promise.allSettled([
    commit,
    waitForBackupForeground({ signal, durationMs: 2_000 }),
  ]);

  if (commitResult.status === 'rejected') {
    throw commitResult.reason;
  }

  if (displayResult.status === 'rejected') {
    throw displayResult.reason;
  }

  await waitForBackupForeground({ signal });
  onProgress(3);
}
