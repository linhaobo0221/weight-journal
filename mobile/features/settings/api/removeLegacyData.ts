import { File } from 'expo-file-system';
import { defaultDatabaseDirectory, deleteDatabaseAsync } from 'expo-sqlite';
import { clearAppReminders } from '@/features/settings/api/localNotifications';

const legacyDatabaseNames = ['weight-journal.db', 'daily-weight.sqlite'] as const;

const sidecarSuffixes = ['-wal', '-shm', '-journal'] as const;

/** Called only before the rebuilt database commits its first schema; never deletes the new file. */
export async function removeLegacyData(): Promise<void> {
  try {
    // Expo SQLite returns an absolute path; FileSystem expects an encoded file URI.
    const directory = new URL('file:///');

    directory.pathname = defaultDatabaseDirectory;
    await clearAppReminders();

    for (const name of legacyDatabaseNames) {
      const database = new File(directory.href, name);

      // The SQLite API rejects deletion while a native connection still owns the old file.
      if (database.info().exists) await deleteDatabaseAsync(name);

      for (const suffix of sidecarSuffixes) {
        const sidecar = new File(directory.href, `${name}${suffix}`);

        if (sidecar.info().exists) sidecar.delete();

        if (sidecar.info().exists) throw new Error('LEGACY_DATA_CLEANUP_FAILED');
      }

      if (database.info().exists) throw new Error('LEGACY_DATA_CLEANUP_FAILED');
    }
  } catch (error) {
    throw new Error('LEGACY_DATA_CLEANUP_FAILED', { cause: error });
  }
}
