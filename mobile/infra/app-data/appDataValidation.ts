import type {
  AppBackupRecord,
  AppBackupSnapshot,
  AppSettings,
  AppWeightRecord,
} from './appDataTypes';
import { normalizeHeightCm, normalizeLanguagePreference } from './profileSettings';
import { isRecordingDateKey } from './recordingDay';
import { normalizeReminderTime } from './reminderTime';
import {
  isWeightPeriod,
  normalizeStoredKilograms as normalizeWeight,
  normalizeWeightUnit,
} from './weightValues';

export const MAX_BACKUP_WEIGHT_RECORDS = 10_000;

export function assertRecordingDateKey(dateKey: string): void {
  if (!isRecordingDateKey(dateKey)) {
    throw new Error('Invalid recording date key');
  }
}

export function copyWeightRecord(record: AppWeightRecord): AppWeightRecord {
  if (Number.isNaN(record.recordedAt.getTime())) {
    throw new Error('Invalid weight record time');
  }

  return {
    heightCmSnapshot: normalizeHeightCm(record.heightCmSnapshot),
    recordedAt: new Date(record.recordedAt.getTime()),
    weight: normalizeWeight(record.weight),
  };
}

function copyBackupRecord(record: AppBackupRecord): AppBackupRecord {
  assertRecordingDateKey(record.dateKey);

  if (!isWeightPeriod(record.period)) {
    throw new Error('Invalid backup weight period');
  }

  const copiedRecord = copyWeightRecord(record);
  const createdAt = new Date(record.createdAt.getTime());

  if (Number.isNaN(createdAt.getTime())) {
    throw new Error('Invalid backup weight record creation time');
  }

  return {
    createdAt,
    dateKey: record.dateKey,
    heightCmSnapshot: copiedRecord.heightCmSnapshot,
    period: record.period,
    recordedAt: copiedRecord.recordedAt,
    weight: copiedRecord.weight,
  };
}

function copyBackupSettings(settings: AppSettings): AppSettings {
  if (
    typeof settings.eveningReminderEnabled !== 'boolean' ||
    typeof settings.morningReminderEnabled !== 'boolean' ||
    typeof settings.onboardingCompleted !== 'boolean'
  ) {
    throw new Error('Invalid backup settings');
  }

  return {
    heightCm: normalizeHeightCm(settings.heightCm),
    languagePreference: normalizeLanguagePreference(settings.languagePreference),
    eveningReminderEnabled: settings.eveningReminderEnabled,
    eveningReminderTime: normalizeReminderTime(settings.eveningReminderTime),
    morningReminderEnabled: settings.morningReminderEnabled,
    morningReminderTime: normalizeReminderTime(settings.morningReminderTime),
    onboardingCompleted: settings.onboardingCompleted,
    targetWeight: settings.targetWeight === null ? null : normalizeWeight(settings.targetWeight),
    weightUnit: normalizeWeightUnit(settings.weightUnit),
  };
}

export function copyBackupSnapshot(snapshot: AppBackupSnapshot): AppBackupSnapshot {
  if (snapshot.weightRecords.length > MAX_BACKUP_WEIGHT_RECORDS) {
    throw new Error('Backup contains too many weight records');
  }

  const uniqueRecordKeys = new Set<string>();
  const weightRecords = snapshot.weightRecords.map((record) => {
    const copiedRecord = copyBackupRecord(record);
    const recordKey = `${copiedRecord.dateKey}:${copiedRecord.period}`;

    if (uniqueRecordKeys.has(recordKey)) {
      throw new Error('Backup contains duplicate weight records');
    }

    uniqueRecordKeys.add(recordKey);
    return copiedRecord;
  });

  return {
    settings: copyBackupSettings(snapshot.settings),
    weightRecords,
  };
}
