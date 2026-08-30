import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type {
  AppDateRange,
  AppDayRecords,
  AppSettings,
  AppWeightPeriod,
  AppWeightRecord,
  SaveWeightRecordInput,
} from '../types';
import type { AppDataPersistence } from './appDataRepository';

const DATABASE_NAME = 'weight-journal.db';
const SCHEMA_VERSION = 1;
const DEFAULT_TARGET_WEIGHT = '58.0';

const SETTING_KEYS = {
  eveningReminderEnabled: 'evening_reminder_enabled',
  morningReminderEnabled: 'morning_reminder_enabled',
  onboardingCompleted: 'onboarding_completed',
  targetWeight: 'target_weight',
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
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(dateKey);

  if (!match) {
    throw new Error('Invalid recording date key');
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error('Invalid recording date key');
  }
}

function normalizeWeight(weight: string): string {
  const trimmedWeight = weight.trim();

  if (!/^\d{1,3}(?:\.\d?)?$/u.test(trimmedWeight)) {
    throw new Error('Invalid weight value');
  }

  const numericWeight = Number(trimmedWeight);

  if (!Number.isFinite(numericWeight) || numericWeight <= 0 || numericWeight > 999.9) {
    throw new Error('Invalid weight value');
  }

  return numericWeight.toFixed(1);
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

  return {
    eveningReminderEnabled: readBooleanSetting(settings, SETTING_KEYS.eveningReminderEnabled, true),
    morningReminderEnabled: readBooleanSetting(settings, SETTING_KEYS.morningReminderEnabled, true),
    onboardingCompleted: readBooleanSetting(settings, SETTING_KEYS.onboardingCompleted, false),
    targetWeight: storedTargetWeight ? normalizeWeight(storedTargetWeight) : DEFAULT_TARGET_WEIGHT,
  };
}

async function readSettings(database: SQLiteDatabase): Promise<AppSettings> {
  const rows = await database.getAllAsync<SettingRow>(
    'SELECT key, value FROM app_settings WHERE key IN (?, ?, ?, ?)',
    [
      SETTING_KEYS.eveningReminderEnabled,
      SETTING_KEYS.morningReminderEnabled,
      SETTING_KEYS.onboardingCompleted,
      SETTING_KEYS.targetWeight,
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

    return database;
  } catch (error: unknown) {
    await database.closeAsync().catch(() => undefined);
    throw error;
  }
}

export function createSqliteAppDataRepository(): AppDataPersistence {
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
    bootstrap(recordingDateKey) {
      assertRecordingDateKey(recordingDateKey);

      return runSerially(async () => {
        const database = await getDatabase();
        const settings = await readSettings(database);
        const dayRecords = await readDayRecords(database, recordingDateKey);

        return { dayRecords, settings };
      });
    },

    completeOnboarding(input) {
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

    loadDateRangeRecords(range) {
      assertRecordingDateKey(range.startDateKey);
      assertRecordingDateKey(range.endDateKey);

      if (range.startDateKey > range.endDateKey) {
        throw new Error('Invalid recording date range');
      }

      return runSerially(async () =>
        readDateRangeRecords(await getDatabase(), range),
      );
    },

    loadDayRecords(recordingDateKey) {
      assertRecordingDateKey(recordingDateKey);
      return runSerially(async () => readDayRecords(await getDatabase(), recordingDateKey));
    },

    loadSettings() {
      return runSerially(async () => readSettings(await getDatabase()));
    },

    saveTargetWeight(targetWeight) {
      const normalizedWeight = normalizeWeight(targetWeight);

      return runSerially(async () => {
        await writeSetting(await getDatabase(), SETTING_KEYS.targetWeight, normalizedWeight);
        return normalizedWeight;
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
