import { utf8ToBytes } from '@noble/hashes/utils.js';

import type {
  AppBackupRecord,
  AppBackupSnapshot,
  AppSettings,
  AppWeightPeriod,
  AppWeightUnit,
} from '@/infra/app-data/appDataTypes';
import { isRecordingDateKey } from '@/infra/app-data/recordingDay';

import {
  BACKUP_DATA_VERSION,
  BACKUP_FORMAT_VERSION,
  BACKUP_KIND,
  BackupError,
  type BackupSummary,
} from './backupTypes';

const MAX_DOCUMENT_BYTES = 1_048_576;
const MAX_WEIGHT_RECORDS = 10_000;
export const EMPTY_CARRIER_DIGEST = '0'.repeat(64);

type BackupDocumentRecord = {
  dateKey: string;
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

function isWeightUnit(value: unknown): value is AppWeightUnit {
  return value === 'jin' || value === 'kg' || value === 'lb';
}

function isWeightPeriod(value: unknown): value is AppWeightPeriod {
  return value === 'morning' || value === 'evening';
}

function isNormalizedWeight(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{1,3}(?:\.\d{1,4})?$/u.test(value)) {
    return false;
  }

  const numericValue = Number(value);
  return Number.isFinite(numericValue) && numericValue > 0 && numericValue <= 999.9;
}

function isReminderTime(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{2}:\d{2}$/u.test(value)) {
    return false;
  }

  const [hourText, minuteText] = value.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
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

function parseSettings(value: unknown): AppSettings {
  if (!isRecord(value)) {
    throw new BackupError('invalid-backup');
  }

  const targetWeight = value.targetWeight;

  if (
    !isBoolean(value.eveningReminderEnabled) ||
    !isReminderTime(value.eveningReminderTime) ||
    !isBoolean(value.morningReminderEnabled) ||
    !isReminderTime(value.morningReminderTime) ||
    !isBoolean(value.onboardingCompleted) ||
    !(targetWeight === null || isNormalizedWeight(targetWeight)) ||
    !isWeightUnit(value.weightUnit)
  ) {
    throw new BackupError('invalid-backup');
  }

  return {
    eveningReminderEnabled: value.eveningReminderEnabled,
    eveningReminderTime: value.eveningReminderTime,
    morningReminderEnabled: value.morningReminderEnabled,
    morningReminderTime: value.morningReminderTime,
    onboardingCompleted: value.onboardingCompleted,
    targetWeight,
    weightUnit: value.weightUnit,
  };
}

function parseWeightRecords(value: unknown): readonly AppBackupRecord[] {
  if (!Array.isArray(value) || value.length > MAX_WEIGHT_RECORDS) {
    throw new BackupError('invalid-backup');
  }

  const uniqueKeys = new Set<string>();
  const weightRecords = value.map((recordValue) => {
    if (
      !isRecord(recordValue) ||
      typeof recordValue.dateKey !== 'string' ||
      !isRecordingDateKey(recordValue.dateKey) ||
      !isWeightPeriod(recordValue.period) ||
      !isNormalizedWeight(recordValue.weight)
    ) {
      throw new BackupError('invalid-backup');
    }

    const uniqueKey = `${recordValue.dateKey}:${recordValue.period}`;

    if (uniqueKeys.has(uniqueKey)) {
      throw new BackupError('invalid-backup');
    }

    uniqueKeys.add(uniqueKey);

    return {
      dateKey: recordValue.dateKey,
      period: recordValue.period,
      recordedAt: parseIsoDate(recordValue.recordedAt),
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
      dateKey: record.dateKey,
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
    value.dataVersion !== BACKUP_DATA_VERSION ||
    typeof value.carrierDigest !== 'string' ||
    !/^[0-9a-f]{64}$/u.test(value.carrierDigest)
  ) {
    throw new BackupError('invalid-backup');
  }

  const exportedAt = parseIsoDate(value.exportedAt);
  const snapshot: AppBackupSnapshot = {
    settings: parseSettings(value.settings),
    weightRecords: parseWeightRecords(value.weightRecords),
  };

  return {
    carrierDigest: value.carrierDigest,
    snapshot,
    summary: createBackupSummary(snapshot, exportedAt),
  };
}
