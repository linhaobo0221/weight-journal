import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { removeLegacyData } from '@/features/settings/api/removeLegacyData';
import { resetDevelopmentDatabase } from '@/features/settings/api/resetDevelopmentDatabase';

const databaseName = 'daily-weight-v1.sqlite';
const schemaVersion = 1;
let opening: Promise<SQLiteDatabase> | null = null;

/** Empty schema only. A user row is created exclusively by final onboarding submission. */
const schema = `
CREATE TABLE app_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  language_preference TEXT NOT NULL CHECK (language_preference IN ('system','zh-CN','ja','en')),
  weight_unit TEXT NOT NULL CHECK (weight_unit IN ('kg','jin','lb')),
  height_cm INTEGER CHECK (height_cm IS NULL OR (typeof(height_cm) = 'integer' AND height_cm > 0)),
  goal_weight_grams INTEGER CHECK (goal_weight_grams IS NULL OR (typeof(goal_weight_grams) = 'integer' AND goal_weight_grams > 0 AND goal_weight_grams <= 9007199254740991)),
  morning_reminder_enabled INTEGER NOT NULL CHECK (morning_reminder_enabled IN (0,1)),
  morning_reminder_minute INTEGER NOT NULL CHECK (typeof(morning_reminder_minute) = 'integer' AND morning_reminder_minute BETWEEN 0 AND 1439),
  evening_reminder_enabled INTEGER NOT NULL CHECK (evening_reminder_enabled IN (0,1)),
  evening_reminder_minute INTEGER NOT NULL CHECK (typeof(evening_reminder_minute) = 'integer' AND evening_reminder_minute BETWEEN 0 AND 1439),
  notification_authorization TEXT NOT NULL CHECK (notification_authorization IN ('unknown','not_determined','denied','authorized','provisional','ephemeral')),
  notification_allowed INTEGER CHECK (notification_allowed IN (0,1)),
  notification_can_ask_again INTEGER CHECK (notification_can_ask_again IN (0,1)),
  notification_last_choice TEXT NOT NULL CHECK (notification_last_choice IN ('requested','skipped')),
  notification_checked_at INTEGER CHECK (notification_checked_at IS NULL OR notification_checked_at > 0),
  notification_sync_state TEXT NOT NULL DEFAULT 'pending' CHECK (notification_sync_state IN ('pending','synced','error')),
  notification_synced_at INTEGER CHECK (notification_synced_at IS NULL OR notification_synced_at > 0),
  onboarding_completed_at INTEGER NOT NULL CHECK (onboarding_completed_at > 0),
  updated_at INTEGER NOT NULL CHECK (updated_at > 0)
);`;

/** A version marker alone cannot prove that initialization created the settings table. */
async function inspectSchema(db: SQLiteDatabase): Promise<'ready' | 'create'> {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (!version || ![0, schemaVersion].includes(version.user_version)) {
    throw new Error('UNSUPPORTED_SETTINGS_SCHEMA');
  }
  const objects = await db.getAllAsync<{ name: string; type: string }>(
    "SELECT name, type FROM sqlite_master WHERE name NOT GLOB 'sqlite_*'",
  );
  if (
    version.user_version === schemaVersion &&
    objects.length === 1 &&
    objects[0].name === 'app_settings' &&
    objects[0].type === 'table'
  ) {
    // Validate the current column contract without reading any saved user values.
    await db.getAllAsync(`SELECT
      id, language_preference, weight_unit, height_cm, goal_weight_grams,
      morning_reminder_enabled, morning_reminder_minute,
      evening_reminder_enabled, evening_reminder_minute,
      notification_authorization, notification_allowed, notification_can_ask_again,
      notification_last_choice, notification_checked_at, notification_sync_state,
      notification_synced_at, onboarding_completed_at, updated_at
      FROM app_settings LIMIT 0`);
    return 'ready';
  }
  if (version.user_version === 0 && objects.length === 0) return 'create';
  throw new Error('UNSUPPORTED_SETTINGS_SCHEMA');
}

async function openSettingsDatabase(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync(databaseName);
  try {
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
    if ((await inspectSchema(db)) === 'create') {
      // Only this generation's empty database can trigger the approved one-time cleanup.
      await removeLegacyData();
      await db.withExclusiveTransactionAsync(async (txn) => {
        const state = await inspectSchema(txn);
        if (state === 'ready') return;
        await txn.execAsync(schema);
        await txn.execAsync(`PRAGMA user_version = ${schemaVersion}`);
      });
      if ((await inspectSchema(db)) !== 'ready') throw new Error('INCOMPLETE_SETTINGS_SCHEMA');
      if (__DEV__) console.info('[settings:schema-initialized]');
    }
    const integrity = await db.getFirstAsync<{ quick_check: string }>('PRAGMA quick_check(1)');
    if (integrity?.quick_check !== 'ok') throw new Error('SETTINGS_INTEGRITY_CHECK_FAILED');
    await resetDevelopmentDatabase(db);
    return db;
  } catch (error) {
    await db.closeAsync().catch(() => undefined);
    throw error;
  }
}

export function getSettingsDatabase(): Promise<SQLiteDatabase> {
  if (!opening) {
    opening = openSettingsDatabase().catch((error: unknown) => {
      opening = null;
      throw error;
    });
  }
  return opening;
}
