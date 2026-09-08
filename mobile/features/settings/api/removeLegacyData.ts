import { File } from 'expo-file-system';
import { defaultDatabaseDirectory, deleteDatabaseAsync } from 'expo-sqlite';
import { clearAppReminders } from '@/features/settings/api/localNotifications';

const legacyDatabaseNames = ['weight-journal.db', 'daily-weight.sqlite'] as const;

const sidecarSuffixes = ['-wal', '-shm', '-journal'] as const;

/** 仅在重建库首次提交 schema 前调用；不会删除新数据库文件。 */
export async function removeLegacyData(): Promise<void> {
  try {
    // Expo SQLite 返回绝对路径，FileSystem 需要编码后的 file URI。
    const directory = new URL('file:///');

    directory.pathname = defaultDatabaseDirectory;
    await clearAppReminders();

    for (const name of legacyDatabaseNames) {
      const database = new File(directory.href, name);

      // 旧库仍被原生连接占用时由 SQLite API 拒绝删除，不绕过该保护。
      if (database.info().exists) {
        await deleteDatabaseAsync(name);
      }

      for (const suffix of sidecarSuffixes) {
        const sidecar = new File(directory.href, `${name}${suffix}`);

        if (sidecar.info().exists) {
          sidecar.delete();
        }

        if (sidecar.info().exists) {
          throw new Error('LEGACY_DATA_CLEANUP_FAILED');
        }
      }

      if (database.info().exists) {
        throw new Error('LEGACY_DATA_CLEANUP_FAILED');
      }
    }
  } catch (error) {
    throw new Error('LEGACY_DATA_CLEANUP_FAILED', { cause: error });
  }
}
