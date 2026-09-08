import { decryptBackupData, encryptBackupData } from '@/features/settings/api/backupCrypto';
import {
  throwIfBackupCancelled,
  waitForBackupForeground,
  waitForBackupIdle,
} from '@/features/settings/api/backupScheduling';
import { readBackupSnapshot } from '@/features/settings/api/backupSnapshot';
import {
  BackupError,
  type BackupSnapshot,
  type BackupSummary,
  backupPlaintextLimitBytes,
  backupRecordLimit,
  type EncryptedBackup,
  getBackupSummary,
} from '@/features/settings/model/backupData';

type Input = Readonly<{
  password: string;
  signal: AbortSignal;
  onProgress: (
    progress: Readonly<{ completedSteps: number; summary: BackupSummary | null }>,
  ) => void;
}>;

/** 记录分批序列化；容量失败必须中止整份导出，不能只保留一部分。 */
async function encodeSnapshot({
  snapshot,
  signal,
}: Readonly<{ snapshot: BackupSnapshot; signal: AbortSignal }>): Promise<Uint8Array> {
  const { records, ...metadata } = snapshot;

  if (records.length > backupRecordLimit) {
    throw new BackupError('capacity');
  }

  const encoder = new TextEncoder();
  const pieces = [encoder.encode(`${JSON.stringify(metadata).slice(0, -1)},"records":[`)];
  let lengthBytes = pieces[0].length + 2;

  try {
    if (lengthBytes > backupPlaintextLimitBytes) {
      throw new BackupError('capacity');
    }

    for (let index = 0; index < records.length; index += 64) {
      await waitForBackupIdle(signal);

      const text = records
        .slice(index, index + 64)
        .map((record) => JSON.stringify(record))
        .join(',');

      const part = encoder.encode(`${index === 0 ? '' : ','}${text}`);

      pieces.push(part);
      lengthBytes += part.length;

      if (lengthBytes > backupPlaintextLimitBytes) {
        throw new BackupError('capacity');
      }
    }

    throwIfBackupCancelled(signal);

    const output = new Uint8Array(lengthBytes);
    let offsetBytes = 0;

    for (const piece of pieces) {
      output.set(piece, offsetBytes);
      offsetBytes += piece.length;
    }

    output.set(encoder.encode(']}'), offsetBytes);

    return output;
  } finally {
    for (const piece of pieces) {
      piece.fill(0);
    }
  }
}

/** 第一步只取得 SQLite 同一时刻的事实，不依赖页面缓存或 mock。 */
export async function readLocalBackupData(signal: AbortSignal): Promise<BackupSnapshot> {
  throwIfBackupCancelled(signal);

  return readBackupSnapshot();
}

/** 第二步压缩后加密，保留原始明文字节只供第三步核对。 */
export async function encryptLocalBackupData({
  snapshot,
  password,
  signal,
}: Readonly<{ snapshot: BackupSnapshot; password: string; signal: AbortSignal }>): Promise<{
  plaintext: Uint8Array;
  encrypted: EncryptedBackup;
}> {
  const plaintext = await encodeSnapshot({ snapshot, signal });

  try {
    throwIfBackupCancelled(signal);

    const envelope = await encryptBackupData({ plaintext, password, signal });

    return { plaintext, encrypted: { envelope, summary: getBackupSummary(snapshot) } };
  } catch (error) {
    plaintext.fill(0);

    throw error;
  }
}

/** 第三步实际解密、解压自检，原始字节全部一致后才承诺备份已生成。 */
export async function prepareBackupSave({
  encrypted,
  plaintext,
  password,
  signal,
}: Readonly<{
  encrypted: EncryptedBackup;
  plaintext: Uint8Array;
  password: string;
  signal: AbortSignal;
}>): Promise<void> {
  throwIfBackupCancelled(signal);

  const verified = await decryptBackupData({ envelope: encrypted.envelope, password, signal });

  try {
    if (verified.length !== plaintext.length) {
      throw new BackupError('prepare');
    }

    for (let offset = 0; offset < plaintext.length; offset += 16_384) {
      await waitForBackupIdle(signal);

      const end = Math.min(offset + 16_384, plaintext.length);

      for (let index = offset; index < end; index += 1) {
        if (verified[index] !== plaintext[index]) {
          throw new BackupError('prepare');
        }
      }
    }
  } finally {
    verified.fill(0);
  }
}

/** 工作与最短展示并行：每步耗时取二者较长者，绝不在工作后再固定等两秒。 */
export async function createEncryptedBackup({
  password,
  signal,
  onProgress,
}: Input): Promise<EncryptedBackup> {
  let stage: 'read' | 'encrypt' | 'prepare' = 'read';

  const data: { plaintext: Uint8Array | null; encrypted: EncryptedBackup | null } = {
    plaintext: null,
    encrypted: null,
  };

  let pendingTask: Promise<unknown> | null = null;
  let succeeded = false;

  try {
    await waitForBackupForeground({ signal });

    const [snapshot] = await Promise.all([
      readLocalBackupData(signal),
      waitForBackupForeground({ signal, durationMs: 2_000 }),
    ]);

    await waitForBackupForeground({ signal });
    onProgress({ completedSteps: 1, summary: getBackupSummary(snapshot) });
    stage = 'encrypt';

    // 先保存结果引用，再等待阶段结束；取消时 finally 才能清理迟到的明文/密文。
    pendingTask = encryptLocalBackupData({ snapshot, password, signal }).then((result) => {
      data.plaintext = result.plaintext;
      data.encrypted = result.encrypted;
    });

    await Promise.all([pendingTask, waitForBackupForeground({ signal, durationMs: 2_000 })]);

    await waitForBackupForeground({ signal });

    if (!data.encrypted || !data.plaintext) {
      throw new BackupError('encrypt');
    }

    onProgress({ completedSteps: 2, summary: getBackupSummary(snapshot) });
    stage = 'prepare';

    pendingTask = prepareBackupSave({
      encrypted: data.encrypted,
      plaintext: data.plaintext,
      password,
      signal,
    });

    await Promise.all([pendingTask, waitForBackupForeground({ signal, durationMs: 2_000 })]);

    await waitForBackupForeground({ signal });
    onProgress({ completedSteps: 3, summary: getBackupSummary(snapshot) });
    succeeded = true;

    return data.encrypted;
  } catch (error) {
    if (signal.aborted || error instanceof BackupError) {
      throw error;
    }

    throw new BackupError(stage);
  } finally {
    // 原生加密不能中途撤回；等迟到结果归还引用后再清理，不能先退出 finally。
    await pendingTask?.catch(() => undefined);
    data.plaintext?.fill(0);

    if (!succeeded) {
      data.encrypted?.envelope.fill(0);
    }
  }
}
