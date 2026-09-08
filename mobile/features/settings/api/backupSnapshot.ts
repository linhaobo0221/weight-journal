import { readAllWeightRecordsFromDatabase } from '@/features/records';
import { getSettingsDatabase } from '@/features/settings/api/settingsDatabase';
import { readSettingsFromDatabase } from '@/features/settings/api/settingsStorage';
import { BackupError, type BackupSnapshot } from '@/features/settings/model/backupData';

/** 同一只读事务冻结设置和全部记录；离开事务后才处理耗时工作。 */
export async function readBackupSnapshot(): Promise<BackupSnapshot> {
  const database = await getSettingsDatabase();
  let snapshot: BackupSnapshot | null = null;

  await database.withExclusiveTransactionAsync(async (transaction) => {
    const settings = await readSettingsFromDatabase(transaction);

    if (!settings) {
      throw new BackupError('read');
    }

    const records = await readAllWeightRecordsFromDatabase(transaction);
    const createdAtMs = Date.now();

    snapshot = {
      format: 'daily-weight',
      version: 2,
      createdAtMs,
      utcOffsetMinutes: -new Date(createdAtMs).getTimezoneOffset(),

      settings: {
        language: settings.language,
        weightUnit: settings.weightUnit,
        heightCm: settings.heightCm,
        goalWeightGrams: settings.goalWeightGrams,
        reminders: settings.reminders,
        completedAt: settings.completedAt,
        updatedAt: settings.updatedAt,
      },

      records,
    };
  });

  if (!snapshot) {
    throw new BackupError('read');
  }

  return snapshot;
}
