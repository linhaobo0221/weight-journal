import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { inspectSchema, schemaVersion } from './databaseInspection';
import { recordIndexes, settingsSchema, weightRecordsSchema } from './databaseSchema';
import { removeLegacyData } from './removeLegacyData';
import { resetDevelopmentDatabase } from './resetDevelopmentDatabase';

const databaseName = 'daily-weight-v1.sqlite';

let opening: Promise<SQLiteDatabase> | null = null;

async function openSettingsDatabase(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync(databaseName);

  try {
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');

    const state = await inspectSchema(db);

    // v1 升级 v2 不进入首次重建的删除旧库流程。
    if (state.kind === 'create') {
      await removeLegacyData();
    }

    if (state.kind !== 'ready') {
      await db.withExclusiveTransactionAsync(async (txn) => {
        const current = await inspectSchema(txn);

        if (current.kind === 'ready') {
          return;
        }

        if (current.kind === 'create') {
          await txn.execAsync(settingsSchema);
        }

        if (current.createRecords) {
          await txn.execAsync(weightRecordsSchema);
        }

        for (const name of current.missingIndexes) {
          await txn.execAsync(recordIndexes[name].sql);
        }

        await txn.execAsync(`PRAGMA user_version = ${schemaVersion}`);
      });
    }

    if ((await inspectSchema(db)).kind !== 'ready') {
      throw new Error('INCOMPLETE_SETTINGS_SCHEMA');
    }

    const integrity = await db.getFirstAsync<{ quick_check: string }>('PRAGMA quick_check(1)');

    if (integrity?.quick_check !== 'ok') {
      throw new Error('SETTINGS_INTEGRITY_CHECK_FAILED');
    }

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
