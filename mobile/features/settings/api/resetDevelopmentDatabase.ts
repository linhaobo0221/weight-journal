import type { SQLiteDatabase } from 'expo-sqlite';
import { clearAppReminders } from '@/features/settings/api/localNotifications';

/** 仅显式启用的开发启动执行重置；普通读取与引导提交保留数据。 */
export async function resetDevelopmentDatabase(db: SQLiteDatabase): Promise<void> {
  if (!__DEV__ || process.env.EXPO_PUBLIC_DEV_RESET_DATABASE !== '1') {
    return;
  }

  // Fast Refresh 保留的是重置完成状态，不是用户设置；完整 Reload 创建新运行周期。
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
