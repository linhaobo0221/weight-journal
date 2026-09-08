import { isWeightRecordValid, type WeightRecord } from '@/features/records';
import { waitForBackupIdle } from '@/features/settings/api/backupScheduling';
import {
  type BackupSnapshot,
  backupPlaintextLimitBytes,
  backupRecordLimit,
} from '@/features/settings/model/backupData';
import { RestoreError } from '@/features/settings/model/restoreBackup';
import { isSettingsDraftValid, type SettingsDraft } from '@/features/settings/model/userSettings';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTimestamp(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value > 0 &&
    Number.isFinite(new Date(value).getTime())
  );
}

function readSnapshotSettings(value: unknown): BackupSnapshot['settings'] {
  if (
    !isObject(value) ||
    !isObject(value.reminders) ||
    !isObject(value.reminders.morning) ||
    !isObject(value.reminders.evening) ||
    !isTimestamp(value.completedAt) ||
    !isTimestamp(value.updatedAt)
  ) {
    throw new RestoreError('image');
  }

  // 已确认对象层级后交给现有字段规则；不把任意 JSON 属性传播到写库参数。
  const settings = value as unknown as BackupSnapshot['settings'];

  if (!isSettingsDraftValid(settings)) {
    throw new RestoreError('image');
  }

  return {
    language: settings.language,
    weightUnit: settings.weightUnit,
    heightCm: settings.heightCm,
    goalWeightGrams: settings.goalWeightGrams,

    reminders: {
      morning: {
        enabled: settings.reminders.morning.enabled,
        minuteOfDay: settings.reminders.morning.minuteOfDay,
      },

      evening: {
        enabled: settings.reminders.evening.enabled,
        minuteOfDay: settings.reminders.evening.minuteOfDay,
      },
    },

    completedAt: settings.completedAt,
    updatedAt: settings.updatedAt,
  } satisfies Readonly<SettingsDraft & { completedAt: number; updatedAt: number }>;
}

function readSnapshotRecord(value: unknown): WeightRecord {
  if (!isObject(value) || typeof value.date !== 'string') {
    throw new RestoreError('image');
  }

  const record = value as unknown as WeightRecord;

  if (!isWeightRecordValid(record)) {
    throw new RestoreError('image');
  }

  return {
    date: record.date,
    period: record.period,
    grams: record.grams,
    recordedAt: record.recordedAt,
    utcOffsetMinutes: record.utcOffsetMinutes,
    updatedAt: record.updatedAt,
    revision: record.revision,
    mutationId: record.mutationId,
  };
}

/** 解密成功不代表结构有效；任一坏记录或重复主键都拒绝整份备份。 */
export async function validateRestoreSnapshot({
  value,
  signal,
}: Readonly<{ value: unknown; signal: AbortSignal }>): Promise<BackupSnapshot> {
  if (
    !isObject(value) ||
    value.format !== 'daily-weight' ||
    value.version !== 2 ||
    !isTimestamp(value.createdAtMs) ||
    typeof value.utcOffsetMinutes !== 'number' ||
    !Number.isInteger(value.utcOffsetMinutes) ||
    Math.abs(value.utcOffsetMinutes) > 840 ||
    !Array.isArray(value.records) ||
    value.records.length > backupRecordLimit
  ) {
    throw new RestoreError('image');
  }

  const settings = readSnapshotSettings(value.settings);
  const createdDate = new Date(value.createdAtMs + value.utcOffsetMinutes * 60_000);

  if (!Number.isFinite(createdDate.getTime())) {
    throw new RestoreError('image');
  }

  const keys = new Set<string>();
  const records: WeightRecord[] = [];

  for (let offset = 0; offset < value.records.length; offset += 128) {
    await waitForBackupIdle(signal);

    for (const entry of value.records.slice(offset, offset + 128)) {
      const record = readSnapshotRecord(entry);
      const key = `${record.date}/${record.period}`;

      if (keys.has(key)) {
        throw new RestoreError('image');
      }

      keys.add(key);
      records.push(record);
    }
  }

  return {
    format: 'daily-weight',
    version: 2,
    createdAtMs: value.createdAtMs,
    utcOffsetMinutes: value.utcOffsetMinutes,
    settings,
    records,
  };
}

export async function parseRestoreSnapshot({
  plaintext,
  signal,
}: Readonly<{ plaintext: Uint8Array; signal: AbortSignal }>): Promise<BackupSnapshot> {
  await waitForBackupIdle(signal);

  try {
    if (plaintext.length === 0 || plaintext.length > backupPlaintextLimitBytes) {
      throw new RestoreError('image');
    }

    const value: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plaintext));

    return await validateRestoreSnapshot({ value, signal });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }

    throw new RestoreError('image');
  }
}
