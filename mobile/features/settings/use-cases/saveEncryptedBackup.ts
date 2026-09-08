import { createBackupImage } from '@/features/settings/api/backupImageCarrier';
import {
  requestBackupPhotoPermission,
  saveBackupPhoto,
} from '@/features/settings/api/backupPhotos';
import { waitForBackupForeground } from '@/features/settings/api/backupScheduling';
import {
  BackupError,
  type BackupSummary,
  type EncryptedBackup,
} from '@/features/settings/model/backupData';
import { type BackupImageSize, getBackupImageSize } from '@/features/settings/model/backupImage';

export type RenderBackupImage = (
  input: Readonly<{
    summary: BackupSummary;
    size: BackupImageSize;
    signal: AbortSignal;
  }>,
) => Promise<string>;

/** 只有保存动作才调用渲染器；创建成功是唯一相册成功边界。 */
export async function saveEncryptedBackup({
  encrypted,
  render,
  signal,
}: Readonly<{
  encrypted: EncryptedBackup;
  render: RenderBackupImage;
  signal: AbortSignal;
}>): Promise<void> {
  try {
    await requestBackupPhotoPermission();
    await waitForBackupForeground({ signal });

    const base64 = await render({
      summary: encrypted.summary,
      size: getBackupImageSize(encrypted.envelope.length),
      signal,
    });

    const png = await createBackupImage({ base64, envelope: encrypted.envelope, signal });

    await waitForBackupForeground({ signal });
    await saveBackupPhoto({ png, signal });
  } catch (error) {
    if (signal.aborted || error instanceof BackupError) {
      throw error;
    }

    throw new BackupError('save');
  }
}
