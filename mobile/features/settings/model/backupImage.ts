import { BackupError, backupEnvelopeOverheadBytes, backupPayloadLimitBytes } from './backupData';

export const backupCardSize = { width: 345, height: 204 } as const;

export const backupImageMaxPixels = 4_600_000;

export type BackupImageSize = Readonly<{ width: number; height: number }>;

/** 只扩大文件分辨率以容纳完整密文，不改变卡片排版或页面字号。 */
export function getBackupImageSize(envelopeLengthBytes: number): BackupImageSize {
  if (
    !Number.isSafeInteger(envelopeLengthBytes) ||
    envelopeLengthBytes <= backupEnvelopeOverheadBytes
  ) {
    throw new BackupError('prepare');
  }

  const requiredPixels = Math.ceil(((envelopeLengthBytes + 4) * 8) / 3);
  const scale = Math.max(3, Math.ceil(Math.sqrt(requiredPixels / (345 * 204))));

  if (scale > 8 || envelopeLengthBytes > backupPayloadLimitBytes + backupEnvelopeOverheadBytes) {
    throw new BackupError('capacity');
  }

  return { width: backupCardSize.width * scale, height: backupCardSize.height * scale };
}
