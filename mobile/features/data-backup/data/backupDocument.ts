import { utf8ToBytes } from '@noble/hashes/utils.js';

import type {
  AppBackupRecord,
  AppBackupSnapshot,
  AppSettings,
  AppWeightPeriod,
} from '@/infra/app-data/appDataTypes';
import { MAX_BACKUP_WEIGHT_RECORDS } from '@/infra/app-data/appDataValidation';
import {
  isAppLanguagePreference,
  isHeightCm,
  normalizeHeightCm,
} from '@/infra/app-data/profileSettings';
import { isRecordingDateKey } from '@/infra/app-data/recordingDay';
import { isReminderTime } from '@/infra/app-data/reminderTime';
import { isStoredKilograms, isWeightPeriod, isWeightUnit } from '@/infra/app-data/weightValues';

import {
  BACKUP_DATA_VERSION,
  BACKUP_FORMAT_VERSION,
  BACKUP_KIND,
  BackupError,
  type BackupSummary,
} from './backupTypes';

const MAX_DOCUMENT_BYTES = 1_048_576;
export const EMPTY_CARRIER_DIGEST = '0'.repeat(64);

type BackupDocumentRecord = {
  createdAt: string;
  dateKey: string;
  heightCmSnapshot: string | null;
  period: AppWeightPeriod;
  recordedAt: string;
  weight: string;
};

type BackupDocument = {
  carrierDigest: string;
  dataVersion: typeof BACKUP_DATA_VERSION;
  exportedAt: string;
  formatVersion: typeof BACKUP_FORMAT_VERSION;
  kind: typeof BACKUP_KIND;
  settings: AppSettings;
  weightRecords: readonly BackupDocumentRecord[];
};

type ParsedBackupDocument = {
  carrierDigest: string;
  snapshot: AppBackupSnapshot;
  summary: BackupSummary;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function parseIsoDate(value: unknown): Date {
  if (typeof value !== 'string') {
    throw new BackupError('invalid-backup');
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime()) || date.toISOString() !== value) {
    throw new BackupError('invalid-backup');
  }

  return date;
}

function parseSettings(value: unknown, dataVersion: number): AppSettings {
  if (!isRecord(value)) {
    throw new BackupError('invalid-backup');
  }

  const targetWeight = value.targetWeight;
  const heightCm = dataVersion === 1 ? null : value.heightCm;
  const languagePreference = dataVersion === 1 ? 'system' : value.languagePreference;

  if (
    !isBoolean(value.eveningReminderEnabled) ||
    !isReminderTime(value.eveningReminderTime) ||
    !isBoolean(value.morningReminderEnabled) ||
    !isReminderTime(value.morningReminderTime) ||
    !isBoolean(value.onboardingCompleted) ||
    !(heightCm === null || isHeightCm(heightCm)) ||
    !isAppLanguagePreference(languagePreference) ||
    !(targetWeight === null || isStoredKilograms(targetWeight)) ||
    !isWeightUnit(value.weightUnit)
  ) {
    throw new BackupError('invalid-backup');
  }

  return {
    heightCm: normalizeHeightCm(heightCm),
    languagePreference,
    eveningReminderEnabled: value.eveningReminderEnabled,
    eveningReminderTime: value.eveningReminderTime,
    morningReminderEnabled: value.morningReminderEnabled,
    morningReminderTime: value.morningReminderTime,
    onboardingCompleted: value.onboardingCompleted,
    targetWeight,
    weightUnit: value.weightUnit,
  };
}

function parseWeightRecords(value: unknown, dataVersion: number): readonly AppBackupRecord[] {
  if (!Array.isArray(value) || value.length > MAX_BACKUP_WEIGHT_RECORDS) {
    throw new BackupError('invalid-backup');
  }

  const uniqueKeys = new Set<string>();
  const weightRecords = value.map((recordValue) => {
    if (
      !isRecord(recordValue) ||
      typeof recordValue.dateKey !== 'string' ||
      !isRecordingDateKey(recordValue.dateKey) ||
      !isWeightPeriod(recordValue.period) ||
      !isStoredKilograms(recordValue.weight)
    ) {
      throw new BackupError('invalid-backup');
    }

    const uniqueKey = `${recordValue.dateKey}:${recordValue.period}`;

    if (uniqueKeys.has(uniqueKey)) {
      throw new BackupError('invalid-backup');
    }

    uniqueKeys.add(uniqueKey);

    const heightCmSnapshot = dataVersion === 1 ? null : recordValue.heightCmSnapshot;

    if (!(heightCmSnapshot === null || isHeightCm(heightCmSnapshot))) {
      throw new BackupError('invalid-backup');
    }

    const recordedAt = parseIsoDate(recordValue.recordedAt);
    const createdAt = dataVersion < 3 ? recordedAt : parseIsoDate(recordValue.createdAt);

    return {
      createdAt,
      dateKey: recordValue.dateKey,
      heightCmSnapshot: normalizeHeightCm(heightCmSnapshot),
      period: recordValue.period,
      recordedAt,
      weight: recordValue.weight,
    } satisfies AppBackupRecord;
  });

  return weightRecords.sort((left, right) => {
    const dateComparison = left.dateKey.localeCompare(right.dateKey);
    return dateComparison === 0 ? left.period.localeCompare(right.period) : dateComparison;
  });
}

export function createBackupSummary(snapshot: AppBackupSnapshot, exportedAt: Date): BackupSummary {
  const dateKeys = snapshot.weightRecords.map((record) => record.dateKey).sort();

  return {
    endDateKey: dateKeys.at(-1) ?? null,
    exportedAt: new Date(exportedAt.getTime()),
    recordCount: snapshot.weightRecords.length,
    startDateKey: dateKeys[0] ?? null,
    targetWeight: snapshot.settings.targetWeight,
    weightUnit: snapshot.settings.weightUnit,
  };
}

export function createBackupDocument(
  snapshot: AppBackupSnapshot,
  exportedAt: Date,
  carrierDigest: string,
): Uint8Array {
  if (!/^[0-9a-f]{64}$/u.test(carrierDigest) || Number.isNaN(exportedAt.getTime())) {
    throw new BackupError('generation-failed');
  }

  const document: BackupDocument = {
    carrierDigest,
    dataVersion: BACKUP_DATA_VERSION,
    exportedAt: exportedAt.toISOString(),
    formatVersion: BACKUP_FORMAT_VERSION,
    kind: BACKUP_KIND,
    settings: snapshot.settings,
    weightRecords: snapshot.weightRecords.map((record) => ({
      createdAt: record.createdAt.toISOString(),
      dateKey: record.dateKey,
      heightCmSnapshot: record.heightCmSnapshot,
      period: record.period,
      recordedAt: record.recordedAt.toISOString(),
      weight: record.weight,
    })),
  };
  const bytes = utf8ToBytes(JSON.stringify(document));

  if (bytes.length > MAX_DOCUMENT_BYTES) {
    throw new BackupError('backup-too-large');
  }

  return bytes;
}

export function parseBackupDocument(bytes: Uint8Array): ParsedBackupDocument {
  if (bytes.length === 0 || bytes.length > MAX_DOCUMENT_BYTES) {
    throw new BackupError('invalid-backup');
  }

  let value: unknown;

  try {
    value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch (error: unknown) {
    throw new BackupError('invalid-backup', { cause: error });
  }

  if (
    !isRecord(value) ||
    value.kind !== BACKUP_KIND ||
    value.formatVersion !== BACKUP_FORMAT_VERSION ||
    (value.dataVersion !== 1 &&
      value.dataVersion !== 2 &&
      value.dataVersion !== BACKUP_DATA_VERSION) ||
    typeof value.carrierDigest !== 'string' ||
    !/^[0-9a-f]{64}$/u.test(value.carrierDigest)
  ) {
    throw new BackupError('invalid-backup');
  }

  const exportedAt = parseIsoDate(value.exportedAt);
  const snapshot: AppBackupSnapshot = {
    settings: parseSettings(value.settings, value.dataVersion),
    weightRecords: parseWeightRecords(value.weightRecords, value.dataVersion),
  };

  return {
    carrierDigest: value.carrierDigest,
    snapshot,
    summary: createBackupSummary(snapshot, exportedAt),
  };
}
