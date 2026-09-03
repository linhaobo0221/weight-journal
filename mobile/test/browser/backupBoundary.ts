import {
  normalizeBackupPassphrase,
  validateBackupPassphrase,
} from '@/features/data-backup/data/backupPassphrase';
import {
  BackupError,
  type BackupRestoreResult,
  type GeneratedBackupImage,
  type SelectedBackupImage,
  type VerifiedBackupImage,
} from '@/features/data-backup/data/backupTypes';

export const backupBoundary = {
  calls: [] as string[],
  deleted: [] as (string | null)[],
  generate: async (): Promise<GeneratedBackupImage> => {
    throw new Error('No generation fixture');
  },
  select: async (): Promise<SelectedBackupImage | null> => null,
  verify: async (): Promise<VerifiedBackupImage> => {
    throw new Error('No verification fixture');
  },
  restore: async (): Promise<BackupRestoreResult> => ({ reminderReconciliationFailed: false }),
  save: async (): Promise<void> => undefined,
  reset() {
    backupBoundary.calls = [];
    backupBoundary.deleted = [];
    backupBoundary.generate = async () => {
      throw new Error('No generation fixture');
    };
    backupBoundary.select = async () => null;
    backupBoundary.verify = async () => {
      throw new Error('No verification fixture');
    };
    backupBoundary.restore = async () => ({ reminderReconciliationFailed: false });
    backupBoundary.save = async () => undefined;
  },
};

export const backupImageModule = {
  normalizePassphrase: normalizeBackupPassphrase,
  validatePassphrase: validateBackupPassphrase,
  isError: (error: unknown): error is BackupError => error instanceof BackupError,
  deleteTemporaryFile: (uri: string | null) => {
    backupBoundary.deleted.push(uri);
  },
  generate: async () => {
    backupBoundary.calls.push('generate');
    return backupBoundary.generate();
  },
  select: async () => {
    backupBoundary.calls.push('select');
    return backupBoundary.select();
  },
  verify: async () => {
    backupBoundary.calls.push('verify');
    return backupBoundary.verify();
  },
  restore: async () => {
    backupBoundary.calls.push('restore');
    return backupBoundary.restore();
  },
  saveToPhotoLibrary: async () => {
    backupBoundary.calls.push('save');
    return backupBoundary.save();
  },
};
