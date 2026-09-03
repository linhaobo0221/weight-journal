import { appDataRepository } from '@/infra/app-data/appDataRepository';
import { reminderService } from '@/infra/reminders/reminderService';
import type { AppLocale } from '@/shared/constants/translations';
import {
  deleteTemporaryBackupFile,
  loadAppIconPngBytes,
  loadBackupCarrierOverlayPngBytes,
  readBackupImageFile,
  saveBackupImageToPhotoLibrary,
  selectBackupImage,
  writeBackupImageFile,
} from './data/backupMedia';
import { normalizeBackupPassphrase, validateBackupPassphrase } from './data/backupPassphrase';
import {
  BackupError,
  type BackupRestoreResult,
  type GeneratedBackupImage,
  isBackupError,
  type VerifiedBackupImage,
} from './data/backupTypes';
import { encryptedBackupImageModule } from './data/encryptedBackupImageModule';

export {
  BACKUP_PASSPHRASE_MAX_LENGTH,
  type BackupPassphraseValidation,
} from './data/backupPassphrase';
export type {
  BackupErrorCode,
  BackupRestoreResult,
  BackupSummary,
  GeneratedBackupImage,
  SelectedBackupImage,
  VerifiedBackupImage,
} from './data/backupTypes';

function createBackupFileName(exportedAt: Date): string {
  const year = exportedAt.getFullYear().toString().padStart(4, '0');
  const month = (exportedAt.getMonth() + 1).toString().padStart(2, '0');
  const day = exportedAt.getDate().toString().padStart(2, '0');
  const hour = exportedAt.getHours().toString().padStart(2, '0');
  const minute = exportedAt.getMinutes().toString().padStart(2, '0');
  const second = exportedAt.getSeconds().toString().padStart(2, '0');
  return `weight-journal-backup-${year}${month}${day}-${hour}${minute}${second}.png`;
}

function assertValidPassphrase(passphrase: string): string {
  if (validateBackupPassphrase(passphrase) !== 'valid') {
    throw new BackupError('generation-failed');
  }

  return normalizeBackupPassphrase(passphrase);
}

async function generate(passphrase: string, locale: AppLocale): Promise<GeneratedBackupImage> {
  const normalizedPassphrase = assertValidPassphrase(passphrase);
  const exportedAt = new Date();
  const snapshot = await appDataRepository.loadBackupSnapshot();
  let iconPngBytes: Uint8Array | null = null;
  let textOverlayPngBytes: Uint8Array | null = null;
  let pngBytes: Uint8Array | null = null;

  try {
    iconPngBytes = await loadAppIconPngBytes();
    textOverlayPngBytes = await loadBackupCarrierOverlayPngBytes(locale);
    const encodedImage = await encryptedBackupImageModule.encrypt(
      snapshot,
      normalizedPassphrase,
      iconPngBytes,
      textOverlayPngBytes,
      exportedAt,
    );
    pngBytes = encodedImage.pngBytes;
    const fileUri = writeBackupImageFile(pngBytes, createBackupFileName(exportedAt));

    return { fileUri, summary: encodedImage.summary };
  } catch (error: unknown) {
    if (error instanceof BackupError) {
      throw error;
    }

    throw new BackupError('generation-failed', { cause: error });
  } finally {
    iconPngBytes?.fill(0);
    textOverlayPngBytes?.fill(0);
    pngBytes?.fill(0);
  }
}

async function verify(fileUri: string, passphrase: string): Promise<VerifiedBackupImage> {
  const normalizedPassphrase = assertValidPassphrase(passphrase);
  const pngBytes = await readBackupImageFile(fileUri);

  try {
    return await encryptedBackupImageModule.decrypt(pngBytes, normalizedPassphrase);
  } finally {
    pngBytes.fill(0);
  }
}

async function restore(
  verifiedBackup: VerifiedBackupImage,
  systemLanguageCode: string | null,
): Promise<BackupRestoreResult> {
  try {
    await appDataRepository.restoreBackupSnapshot(verifiedBackup.snapshot);
  } catch (error: unknown) {
    throw new BackupError('restore-failed', { cause: error });
  }

  try {
    await reminderService.reconcile(systemLanguageCode);
    return { reminderReconciliationFailed: false };
  } catch {
    return { reminderReconciliationFailed: true };
  }
}

/** The only runtime API exposed to data-backup pages, hooks, and UI. */
export const backupImageModule = Object.freeze({
  deleteTemporaryFile: deleteTemporaryBackupFile,
  generate,
  isError: isBackupError,
  normalizePassphrase: normalizeBackupPassphrase,
  restore,
  saveToPhotoLibrary: saveBackupImageToPhotoLibrary,
  select: selectBackupImage,
  validatePassphrase: validateBackupPassphrase,
  verify,
});
