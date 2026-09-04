import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

const DATABASE_NAME = 'weight-journal.db';
const SCHEMA_VERSION = 5;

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

const CREATE_SCHEMA_VERSION_FOUR_SQL = `
  ALTER TABLE weight_records ADD COLUMN height_cm_snapshot TEXT;
`;

const CREATE_SCHEMA_VERSION_FIVE_SQL = `
  ALTER TABLE weight_records ADD COLUMN created_at TEXT;
  UPDATE weight_records
  SET created_at = recorded_at
  WHERE created_at IS NULL;
`;

type UserVersionRow = { user_version: number };

export async function openAndMigrateDatabase(): Promise<SQLiteDatabase> {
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

    if (currentVersion < 4) {
      await database.withTransactionAsync(async () => {
        await database.execAsync(CREATE_SCHEMA_VERSION_FOUR_SQL);
        await database.execAsync('PRAGMA user_version = 4');
      });
    }

    if (currentVersion < 5) {
      await database.withTransactionAsync(async () => {
        await database.execAsync(CREATE_SCHEMA_VERSION_FIVE_SQL);
        await database.execAsync('PRAGMA user_version = 5');
      });
    }

    return database;
  } catch (error: unknown) {
    await database.closeAsync().catch(() => undefined);
    throw error;
  }
}
