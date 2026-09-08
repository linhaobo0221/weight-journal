import type { WeightRecord } from '@/features/records';
import type { SettingsDraft } from '@/features/settings/model/userSettings';

export const backupPlaintextLimitBytes = 8_000_000;

export const backupPayloadLimitBytes = 1_500_000;

export const backupEnvelopeOverheadBytes = 65;

export const backupRecordLimit = 40_000;

export type BackupSnapshot = Readonly<{
  format: 'daily-weight';
  version: 2;
  createdAtMs: number;
  utcOffsetMinutes: number;
  settings: Readonly<SettingsDraft & { completedAt: number; updatedAt: number }>;
  records: readonly Readonly<WeightRecord>[];
}>;

export type BackupSummary = Readonly<{
  recordsCount: number;
  createdAtMs: number;
  createdAtLabel: string;
}>;

export type EncryptedBackup = Readonly<{
  summary: BackupSummary;
  envelope: Uint8Array;
}>;

export type BackupFailure = 'read' | 'encrypt' | 'prepare' | 'capacity' | 'permission' | 'save';

export class BackupError extends Error {
  constructor(readonly kind: BackupFailure) {
    super(`BACKUP_${kind.toUpperCase()}_FAILED`);
  }
}

export function getBackupSummary(snapshot: BackupSnapshot): BackupSummary {
  const date = new Date(snapshot.createdAtMs + snapshot.utcOffsetMinutes * 60_000);

  const day = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]
    .map((value) => String(value).padStart(2, '0'))
    .join('/');

  const time = [date.getUTCHours(), date.getUTCMinutes()]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');

  return {
    recordsCount: snapshot.records.length,
    createdAtMs: snapshot.createdAtMs,
    createdAtLabel: `${day} ${time}`,
  };
}
