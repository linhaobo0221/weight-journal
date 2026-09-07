import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { recordIndexes, settingsSchema, weightRecordsSchema } from './databaseSchema';
import { removeLegacyData } from './removeLegacyData';
import { resetDevelopmentDatabase } from './resetDevelopmentDatabase';

const databaseName = 'daily-weight-v1.sqlite';
const schemaVersion = 2;
let opening: Promise<SQLiteDatabase> | null = null;
type SchemaState = 'ready' | 'create' | 'migrate';

function normalizeDDL(sql: string): string {
  return sql.replace(/\s+/g, ' ').trim().replace(/;$/, '');
}

/** Verify actual DDL, including constraints and indexes, before trusting a version marker. */
async function inspectSchema(db: SQLiteDatabase): Promise<SchemaState> {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (!version || ![0, 1, schemaVersion].includes(version.user_version)) {
    throw new Error('UNSUPPORTED_SETTINGS_SCHEMA');
  }
  const objects = await db.getAllAsync<{ name: string; type: string; sql: string }>(
    "SELECT name, type, sql FROM sqlite_master WHERE name NOT GLOB 'sqlite_*'",
  );
  if (version.user_version === 0 && objects.length === 0) return 'create';
  const expected = [
    { name: 'app_settings', type: 'table', sql: settingsSchema },
    ...(version.user_version === schemaVersion
      ? [
          { name: 'weight_records', type: 'table', sql: weightRecordsSchema },
          ...Object.entries(recordIndexes).map(([name, sql]) => ({ name, type: 'index', sql })),
        ]
      : []),
  ];
  if (
    version.user_version === 0 ||
    objects.length !== expected.length ||
    !expected.every((definition) =>
      objects.some(
        (object) =>
          object.name === definition.name &&
          object.type === definition.type &&
          normalizeDDL(object.sql) === normalizeDDL(definition.sql),
      ),
    )
  ) {
    throw new Error('UNSUPPORTED_SETTINGS_SCHEMA');
  }
  return version.user_version === schemaVersion ? 'ready' : 'migrate';
}

async function openSettingsDatabase(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync(databaseName);
  try {
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
    const state = await inspectSchema(db);
    // A v1 → v2 migration never enters the destructive, first-generation cleanup.
    if (state === 'create') await removeLegacyData();
    if (state !== 'ready') {
      await db.withExclusiveTransactionAsync(async (txn) => {
        const current = await inspectSchema(txn);
        if (current === 'ready') return;
        if (current === 'create') await txn.execAsync(settingsSchema);
        await txn.execAsync(weightRecordsSchema);
        for (const sql of Object.values(recordIndexes)) await txn.execAsync(sql);
        await txn.execAsync(`PRAGMA user_version = ${schemaVersion}`);
      });
    }
    if ((await inspectSchema(db)) !== 'ready') throw new Error('INCOMPLETE_SETTINGS_SCHEMA');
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
