import type { SQLiteDatabase } from 'expo-sqlite';
import { clearAppReminders } from '@/features/settings/api/localNotifications';

/** Opt-in startup reset only; normal reads and onboarding submissions retain their data. */
export async function resetDevelopmentDatabase(db: SQLiteDatabase): Promise<void> {
  if (!__DEV__ || process.env.EXPO_PUBLIC_DEV_RESET_DATABASE !== '1') return;

  // Survive Fast Refresh without retaining settings; a full Reload creates a fresh runtime.
  const runtime: typeof globalThis & {
    __dailyWeightDevelopmentDatabaseReset?: Promise<void>;
  } = globalThis;

  if (!runtime.__dailyWeightDevelopmentDatabaseReset) {
    runtime.__dailyWeightDevelopmentDatabaseReset = (async () => {
      await clearAppReminders();

      await db.withExclusiveTransactionAsync(async (txn) => {
        await txn.execAsync('DELETE FROM app_settings');
      });

      console.info('[settings:development-reset]');
    })().catch((error: unknown) => {
      delete runtime.__dailyWeightDevelopmentDatabaseReset;

      throw new Error('DEVELOPMENT_DATABASE_RESET_FAILED', { cause: error });
    });
  }

  await runtime.__dailyWeightDevelopmentDatabaseReset;
}
