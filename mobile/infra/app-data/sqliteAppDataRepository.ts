import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type {
  AppBackupRecord,
  AppBackupSnapshot,
  AppDateRange,
  AppDayRecords,
  AppReminderPeriod,
  AppSettings,
  AppWeightPeriod,
  AppWeightRecord,
  AppWeightUnit,
  CompleteOnboardingInput,
  SaveReminderPreferenceInput,
  SaveWeightRecordInput,
} from './appDataTypes';
import { getPreviousRecordingDateKey, isRecordingDateKey } from './recordingDay';
import { DEFAULT_REMINDER_TIMES, normalizeReminderTime } from './reminderTime';

const DATABASE_NAME = 'weight-journal.db';
const SCHEMA_VERSION = 3;
const DEFAULT_WEIGHT_UNIT: AppWeightUnit = 'kg';

const SETTING_KEYS = {
  eveningReminderEnabled: 'evening_reminder_enabled',
  eveningReminderTime: 'evening_reminder_time',
  morningReminderEnabled: 'morning_reminder_enabled',
  morningReminderTime: 'morning_reminder_time',
  onboardingCompleted: 'onboarding_completed',
  targetWeight: 'target_weight',
  weightUnit: 'weight_unit',
} as const;

const CREATE_SCHEMA_VERSION_ONE_SQL = `
  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS weight_records (
    recording_date TEXT NOT NULL,
    period TEXT NOT NULL CHECK (period IN ('morning', 'evening')),
    weight TEXT NOT NULL,
    recorded_at TEXT NOT NULL,
    PRIMARY KEY (recording_date, period)
  );

  CREATE INDEX IF NOT EXISTS weight_records_recording_date_index
    ON weight_records (recording_date);
`;

const CREATE_SCHEMA_VERSION_TWO_SQL = `
  CREATE TABLE IF NOT EXISTS diet_recommendations (
    source_date TEXT NOT NULL,
    locale TEXT NOT NULL CHECK (locale IN ('zh-CN', 'ja')),
    input_fingerprint TEXT NOT NULL,
    prompt_version TEXT NOT NULL,
    recommendation_date TEXT NOT NULL,
    content_json TEXT NOT NULL,
    generated_at TEXT NOT NULL,
    PRIMARY KEY (source_date, locale)
  );
`;

const CREATE_SCHEMA_VERSION_THREE_SQL = `
  DROP TABLE IF EXISTS diet_recommendations;
`;

const UPSERT_SETTING_SQL = `
  INSERT INTO app_settings (key, value)
  VALUES (?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value
`;

const UPSERT_WEIGHT_RECORD_SQL = `
  INSERT INTO weight_records (recording_date, period, weight, recorded_at)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(recording_date, period) DO UPDATE SET
    weight = excluded.weight,
    recorded_at = excluded.recorded_at
`;

const DELETE_DAY_RECORDS_SQL = `
  DELETE FROM weight_records
  WHERE recording_date = ?
`;

const DELETE_ALL_WEIGHT_RECORDS_SQL = 'DELETE FROM weight_records';
const DELETE_ALL_SETTINGS_SQL = 'DELETE FROM app_settings';
const MAX_BACKUP_WEIGHT_RECORDS = 10_000;

type SettingRow = {
  key: string;
  value: string;
};

type UserVersionRow = {
  user_version: number;
};

type WeightRecordRow = {
  period: string;
  recorded_at: string;
  recording_date: string;
  weight: string;
};

function assertRecordingDateKey(dateKey: string): void {
  if (!isRecordingDateKey(dateKey)) {
    throw new Error('Invalid recording date key');
  }
}

function normalizeWeight(weight: string): string {
  const trimmedWeight = weight.trim();

  if (!/^\d{1,3}(?:\.\d{1,4})?$/u.test(trimmedWeight)) {
    throw new Error('Invalid weight value');
  }

  const numericWeight = Number(trimmedWeight);

  if (!Number.isFinite(numericWeight) || numericWeight <= 0 || numericWeight > 999.9) {
    throw new Error('Invalid weight value');
  }

  const normalizedWeight = numericWeight.toFixed(4).replace(/0+$/u, '').replace(/\.$/u, '');
  return normalizedWeight.includes('.') ? normalizedWeight : `${normalizedWeight}.0`;
}

function normalizeWeightUnit(weightUnit: string): AppWeightUnit {
  if (weightUnit === 'jin' || weightUnit === 'kg' || weightUnit === 'lb') {
    return weightUnit;
  }

  throw new Error('Invalid weight unit');
}

function copyWeightRecord(record: AppWeightRecord): AppWeightRecord {
  if (Number.isNaN(record.recordedAt.getTime())) {
    throw new Error('Invalid weight record time');
  }

  return {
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

  return {
    dateKey: record.dateKey,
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
    eveningReminderEnabled: settings.eveningReminderEnabled,
    eveningReminderTime: normalizeReminderTime(settings.eveningReminderTime),
    morningReminderEnabled: settings.morningReminderEnabled,
    morningReminderTime: normalizeReminderTime(settings.morningReminderTime),
    onboardingCompleted: settings.onboardingCompleted,
    targetWeight: settings.targetWeight === null ? null : normalizeWeight(settings.targetWeight),
    weightUnit: normalizeWeightUnit(settings.weightUnit),
  };
}

function copyBackupSnapshot(snapshot: AppBackupSnapshot): AppBackupSnapshot {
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

function parseWeightRecordRow(row: WeightRecordRow): AppWeightRecord {
  const recordedAt = new Date(row.recorded_at);

  if (Number.isNaN(recordedAt.getTime())) {
    throw new Error('Stored weight record has an invalid time');
  }

  return {
    recordedAt,
    weight: normalizeWeight(row.weight),
  };
}

function isWeightPeriod(period: string): period is AppWeightPeriod {
  return period === 'morning' || period === 'evening';
}

function readBooleanSetting(
  settings: ReadonlyMap<string, string>,
  key: string,
  defaultValue: boolean,
): boolean {
  const value = settings.get(key);

  if (value === undefined) {
    return defaultValue;
  }

  if (value === '1') {
    return true;
  }

  if (value === '0') {
    return false;
  }

  throw new Error('Stored app setting has an invalid boolean value');
}

function createSettings(rows: readonly SettingRow[]): AppSettings {
  const settings = new Map(rows.map((row) => [row.key, row.value]));
  const storedTargetWeight = settings.get(SETTING_KEYS.targetWeight);
  const storedEveningReminderTime = settings.get(SETTING_KEYS.eveningReminderTime);
  const storedMorningReminderTime = settings.get(SETTING_KEYS.morningReminderTime);

  return {
    eveningReminderEnabled: readBooleanSetting(settings, SETTING_KEYS.eveningReminderEnabled, true),
    eveningReminderTime: storedEveningReminderTime
      ? normalizeReminderTime(storedEveningReminderTime)
      : DEFAULT_REMINDER_TIMES.evening,
    morningReminderEnabled: readBooleanSetting(settings, SETTING_KEYS.morningReminderEnabled, true),
    morningReminderTime: storedMorningReminderTime
      ? normalizeReminderTime(storedMorningReminderTime)
      : DEFAULT_REMINDER_TIMES.morning,
    onboardingCompleted: readBooleanSetting(settings, SETTING_KEYS.onboardingCompleted, false),
    targetWeight: storedTargetWeight ? normalizeWeight(storedTargetWeight) : null,
    weightUnit: settings.has(SETTING_KEYS.weightUnit)
      ? normalizeWeightUnit(settings.get(SETTING_KEYS.weightUnit) ?? '')
      : DEFAULT_WEIGHT_UNIT,
  };
}

async function readSettings(database: SQLiteDatabase): Promise<AppSettings> {
  const rows = await database.getAllAsync<SettingRow>(
    'SELECT key, value FROM app_settings WHERE key IN (?, ?, ?, ?, ?, ?, ?)',
    [
      SETTING_KEYS.eveningReminderEnabled,
      SETTING_KEYS.eveningReminderTime,
      SETTING_KEYS.morningReminderEnabled,
      SETTING_KEYS.morningReminderTime,
      SETTING_KEYS.onboardingCompleted,
      SETTING_KEYS.targetWeight,
      SETTING_KEYS.weightUnit,
    ],
  );

  return createSettings(rows);
}

async function readDayRecords(
  database: SQLiteDatabase,
  recordingDateKey: string,
): Promise<AppDayRecords> {
  const rows = await database.getAllAsync<WeightRecordRow>(
    `
      SELECT recording_date, period, weight, recorded_at
      FROM weight_records
      WHERE recording_date = ?
    `,
    [recordingDateKey],
  );
  const dayRecords: AppDayRecords = {
    dateKey: recordingDateKey,
    eveningRecord: null,
    morningRecord: null,
  };

  for (const row of rows) {
    if (!isWeightPeriod(row.period)) {
      throw new Error('Stored weight record has an invalid period');
    }

    const record = parseWeightRecordRow(row);

    if (row.period === 'morning') {
      dayRecords.morningRecord = record;
    } else {
      dayRecords.eveningRecord = record;
    }
  }

  return dayRecords;
}

async function readDateRangeRecords(
  database: SQLiteDatabase,
  range: AppDateRange,
): Promise<readonly AppDayRecords[]> {
  const rows = await database.getAllAsync<WeightRecordRow>(
    `
      SELECT recording_date, period, weight, recorded_at
      FROM weight_records
      WHERE recording_date >= ? AND recording_date <= ?
      ORDER BY recording_date DESC, period ASC
    `,
    [range.startDateKey, range.endDateKey],
  );
  const recordsByDate = new Map<string, AppDayRecords>();

  for (const row of rows) {
    assertRecordingDateKey(row.recording_date);

    if (!isWeightPeriod(row.period)) {
      throw new Error('Stored weight record has an invalid period');
    }

    const dayRecords = recordsByDate.get(row.recording_date) ?? {
      dateKey: row.recording_date,
      eveningRecord: null,
      morningRecord: null,
    };
    const record = parseWeightRecordRow(row);

    if (row.period === 'morning') {
      dayRecords.morningRecord = record;
    } else {
      dayRecords.eveningRecord = record;
    }

    recordsByDate.set(row.recording_date, dayRecords);
  }

  return [...recordsByDate.values()];
}

async function readAllWeightRecords(database: SQLiteDatabase): Promise<readonly AppBackupRecord[]> {
  const rows = await database.getAllAsync<WeightRecordRow>(`
    SELECT recording_date, period, weight, recorded_at
    FROM weight_records
    ORDER BY recording_date ASC, period ASC
  `);

  return rows.map((row) => {
    assertRecordingDateKey(row.recording_date);

    if (!isWeightPeriod(row.period)) {
      throw new Error('Stored weight record has an invalid period');
    }

    const record = parseWeightRecordRow(row);

    return {
      dateKey: row.recording_date,
      period: row.period,
      recordedAt: record.recordedAt,
      weight: record.weight,
    };
  });
}

async function readLatestWeightRecord(database: SQLiteDatabase): Promise<AppWeightRecord | null> {
  const row = await database.getFirstAsync<WeightRecordRow>(`
    SELECT recording_date, period, weight, recorded_at
    FROM weight_records
    ORDER BY
      recording_date DESC,
      CASE period WHEN 'evening' THEN 1 ELSE 0 END DESC
    LIMIT 1
  `);

  if (!row) {
    return null;
  }

  assertRecordingDateKey(row.recording_date);

  if (!isWeightPeriod(row.period)) {
    throw new Error('Stored weight record has an invalid period');
  }

  return parseWeightRecordRow(row);
}

async function readFirstWeightRecord(database: SQLiteDatabase): Promise<AppWeightRecord | null> {
  const row = await database.getFirstAsync<WeightRecordRow>(`
    SELECT recording_date, period, weight, recorded_at
    FROM weight_records
    ORDER BY
      recorded_at ASC,
      recording_date ASC,
      CASE period WHEN 'morning' THEN 0 ELSE 1 END ASC
    LIMIT 1
  `);

  if (!row) {
    return null;
  }

  assertRecordingDateKey(row.recording_date);

  if (!isWeightPeriod(row.period)) {
    throw new Error('Stored weight record has an invalid period');
  }

  return parseWeightRecordRow(row);
}

async function writeSetting(database: SQLiteDatabase, key: string, value: string): Promise<void> {
  await database.runAsync(UPSERT_SETTING_SQL, [key, value]);
}

async function openAndMigrateDatabase(): Promise<SQLiteDatabase> {
  const database = await openDatabaseAsync(DATABASE_NAME);

  try {
    await database.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

    const versionRow = await database.getFirstAsync<UserVersionRow>('PRAGMA user_version');
    const currentVersion = versionRow?.user_version ?? 0;

    if (currentVersion > SCHEMA_VERSION) {
      throw new Error('The local database schema is newer than this app supports');
    }

    if (currentVersion < 1) {
      await database.withTransactionAsync(async () => {
        await database.execAsync(CREATE_SCHEMA_VERSION_ONE_SQL);
        await database.execAsync('PRAGMA user_version = 1');
      });
    }

    if (currentVersion < 2) {
      await database.withTransactionAsync(async () => {
        await database.execAsync(CREATE_SCHEMA_VERSION_TWO_SQL);
        await database.execAsync('PRAGMA user_version = 2');
      });
    }

    if (currentVersion < 3) {
      await database.withTransactionAsync(async () => {
        await database.execAsync(CREATE_SCHEMA_VERSION_THREE_SQL);
        await database.execAsync('PRAGMA user_version = 3');
      });
    }

    return database;
  } catch (error: unknown) {
    await database.closeAsync().catch(() => undefined);
    throw error;
  }
}

export function createSqliteAppDataRepository() {
  let databasePromise: Promise<SQLiteDatabase> | null = null;
  let operationTail: Promise<void> = Promise.resolve();

  const getDatabase = () => {
    if (!databasePromise) {
      databasePromise = openAndMigrateDatabase().catch((error: unknown) => {
        databasePromise = null;
        throw error;
      });
    }

    return databasePromise;
  };

  const runSerially = <Result>(operation: () => Promise<Result>): Promise<Result> => {
    const result = operationTail.then(operation, operation);
    operationTail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  };

  return {
    completeOnboarding(input: CompleteOnboardingInput) {
      return runSerially(async () => {
        const database = await getDatabase();

        await database.withTransactionAsync(async () => {
          await writeSetting(
            database,
            SETTING_KEYS.morningReminderEnabled,
            input.morningReminderEnabled ? '1' : '0',
          );
          await writeSetting(
            database,
            SETTING_KEYS.eveningReminderEnabled,
            input.eveningReminderEnabled ? '1' : '0',
          );
          await writeSetting(database, SETTING_KEYS.onboardingCompleted, '1');
        });
      });
    },

    deleteDayRecords(recordingDateKey: string) {
      assertRecordingDateKey(recordingDateKey);

      return runSerially(async () => {
        await (await getDatabase()).runAsync(DELETE_DAY_RECORDS_SQL, [recordingDateKey]);
      });
    },

    loadBackupSnapshot() {
      return runSerially(async () => {
        const database = await getDatabase();

        return {
          settings: await readSettings(database),
          weightRecords: await readAllWeightRecords(database),
        };
      });
    },

    loadDateRangeRecords(range: AppDateRange) {
      assertRecordingDateKey(range.startDateKey);
      assertRecordingDateKey(range.endDateKey);

      if (range.startDateKey > range.endDateKey) {
        throw new Error('Invalid recording date range');
      }

      return runSerially(async () => readDateRangeRecords(await getDatabase(), range));
    },

    loadDayRecords(recordingDateKey: string) {
      assertRecordingDateKey(recordingDateKey);
      return runSerially(async () => readDayRecords(await getDatabase(), recordingDateKey));
    },

    loadGoalProgressSnapshot() {
      return runSerially(async () => {
        const database = await getDatabase();

        return {
          firstWeightRecord: await readFirstWeightRecord(database),
          latestWeightRecord: await readLatestWeightRecord(database),
          settings: await readSettings(database),
        };
      });
    },

    loadLatestWeightRecord() {
      return runSerially(async () => readLatestWeightRecord(await getDatabase()));
    },

    loadSettings() {
      return runSerially(async () => readSettings(await getDatabase()));
    },

    loadTodaySnapshot(recordingDateKey: string) {
      assertRecordingDateKey(recordingDateKey);

      return runSerially(async () => {
        const database = await getDatabase();
        const settings = await readSettings(database);
        const dayRecords = await readDayRecords(database, recordingDateKey);
        const previousDateKey = getPreviousRecordingDateKey(recordingDateKey);
        const previousDayRecords = previousDateKey
          ? await readDayRecords(database, previousDateKey)
          : null;
        const firstWeightRecord = await readFirstWeightRecord(database);
        const latestWeightRecord = await readLatestWeightRecord(database);

        return {
          dayRecords,
          firstWeightRecord,
          latestWeightRecord,
          previousEveningRecord: previousDayRecords?.eveningRecord ?? null,
          settings,
        };
      });
    },

    restoreBackupSnapshot(snapshot: AppBackupSnapshot) {
      const copiedSnapshot = copyBackupSnapshot(snapshot);

      return runSerially(async () => {
        const database = await getDatabase();

        await database.withTransactionAsync(async () => {
          await database.execAsync(DELETE_ALL_WEIGHT_RECORDS_SQL);
          await database.execAsync(DELETE_ALL_SETTINGS_SQL);
          await writeSetting(
            database,
            SETTING_KEYS.eveningReminderEnabled,
            copiedSnapshot.settings.eveningReminderEnabled ? '1' : '0',
          );
          await writeSetting(
            database,
            SETTING_KEYS.eveningReminderTime,
            copiedSnapshot.settings.eveningReminderTime,
          );
          await writeSetting(
            database,
            SETTING_KEYS.morningReminderEnabled,
            copiedSnapshot.settings.morningReminderEnabled ? '1' : '0',
          );
          await writeSetting(
            database,
            SETTING_KEYS.morningReminderTime,
            copiedSnapshot.settings.morningReminderTime,
          );
          await writeSetting(
            database,
            SETTING_KEYS.onboardingCompleted,
            copiedSnapshot.settings.onboardingCompleted ? '1' : '0',
          );
          await writeSetting(database, SETTING_KEYS.weightUnit, copiedSnapshot.settings.weightUnit);

          if (copiedSnapshot.settings.targetWeight !== null) {
            await writeSetting(
              database,
              SETTING_KEYS.targetWeight,
              copiedSnapshot.settings.targetWeight,
            );
          }

          const statement = await database.prepareAsync(UPSERT_WEIGHT_RECORD_SQL);

          try {
            for (const record of copiedSnapshot.weightRecords) {
              await statement.executeAsync([
                record.dateKey,
                record.period,
                record.weight,
                record.recordedAt.toISOString(),
              ]);
            }
          } finally {
            await statement.finalizeAsync();
          }
        });
      });
    },

    saveReminderPreference(period: AppReminderPeriod, input: SaveReminderPreferenceInput) {
      if (period !== 'morning' && period !== 'evening') {
        throw new Error('Invalid reminder period');
      }

      if (typeof input.enabled !== 'boolean') {
        throw new Error('Invalid reminder enabled state');
      }

      const normalizedReminderTime = normalizeReminderTime(input.reminderTime);
      const enabledSettingKey =
        period === 'morning'
          ? SETTING_KEYS.morningReminderEnabled
          : SETTING_KEYS.eveningReminderEnabled;
      const timeSettingKey =
        period === 'morning' ? SETTING_KEYS.morningReminderTime : SETTING_KEYS.eveningReminderTime;

      return runSerially(async () => {
        const database = await getDatabase();

        await database.withTransactionAsync(async () => {
          await writeSetting(database, enabledSettingKey, input.enabled ? '1' : '0');
          await writeSetting(database, timeSettingKey, normalizedReminderTime);
        });

        return {
          enabled: input.enabled,
          reminderTime: normalizedReminderTime,
        };
      });
    },

    saveTargetWeight(targetWeight: string) {
      const normalizedWeight = normalizeWeight(targetWeight);

      return runSerially(async () => {
        await writeSetting(await getDatabase(), SETTING_KEYS.targetWeight, normalizedWeight);
        return normalizedWeight;
      });
    },

    saveWeightUnit(weightUnit: AppWeightUnit) {
      const normalizedWeightUnit = normalizeWeightUnit(weightUnit);

      return runSerially(async () => {
        await writeSetting(await getDatabase(), SETTING_KEYS.weightUnit, normalizedWeightUnit);
        return normalizedWeightUnit;
      });
    },

    saveWeightRecord(input: SaveWeightRecordInput) {
      assertRecordingDateKey(input.dateKey);
      const record = copyWeightRecord(input.record);

      return runSerially(async () => {
        const database = await getDatabase();
        await database.runAsync(UPSERT_WEIGHT_RECORD_SQL, [
          input.dateKey,
          input.period,
          record.weight,
          record.recordedAt.toISOString(),
        ]);

        return copyWeightRecord(record);
      });
    },
  };
}
