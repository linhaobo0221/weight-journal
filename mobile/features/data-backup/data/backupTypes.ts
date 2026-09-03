import type { AppBackupSnapshot, AppWeightUnit } from '@/infra/app-data/appDataTypes';

export const BACKUP_KIND = 'weight-journal-encrypted-image';
export const BACKUP_FORMAT_VERSION = 1;
export const BACKUP_DATA_VERSION = 2;

export type BackupErrorCode =
  | 'authentication-failed'
  | 'backup-too-large'
  | 'generation-failed'
  | 'invalid-backup'
  | 'permission-denied'
  | 'read-failed'
  | 'restore-failed'
  | 'unsupported-platform'
  | 'write-failed';

export class BackupError extends Error {
  readonly code: BackupErrorCode;

  constructor(code: BackupErrorCode, options?: { cause?: unknown }) {
    super(code, options);
    this.name = 'BackupError';
    this.code = code;
  }
}

export type BackupSummary = {
  endDateKey: string | null;
  exportedAt: Date;
  recordCount: number;
  startDateKey: string | null;
  targetWeight: string | null;
  weightUnit: AppWeightUnit;
};

export type GeneratedBackupImage = {
  fileUri: string;
  summary: BackupSummary;
};

export type SelectedBackupImage = {
  fileName: string | null;
  height: number;
  uri: string;
  width: number;
};

export type VerifiedBackupImage = {
  snapshot: AppBackupSnapshot;
  summary: BackupSummary;
};

export type BackupRestoreResult = {
  reminderReconciliationFailed: boolean;
};

export function isBackupError(error: unknown): error is BackupError {
  return error instanceof BackupError;
}
