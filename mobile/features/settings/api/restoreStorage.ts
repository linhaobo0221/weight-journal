import { replaceWeightRecordsInTransaction, restoredWeightRecordsMatch } from '@/features/records';
import { getSettingsDatabase } from '@/features/settings/api/settingsDatabase';
import { readSettingsFromDatabase } from '@/features/settings/api/settingsStorage';
import { type PreparedRestore, RestoreError } from '@/features/settings/model/restoreBackup';
import { isSettingsDraftValid, type UserSettings } from '@/features/settings/model/userSettings';

function restoredSettingsMatch({
  actual,
  expected,
}: Readonly<{
  actual: UserSettings | null;
  expected: PreparedRestore['settings'];
}>): boolean {
  return (
    actual !== null &&
    actual.language === expected.language &&
    actual.weightUnit === expected.weightUnit &&
    actual.heightCm === expected.heightCm &&
    actual.goalWeightGrams === expected.goalWeightGrams &&
    actual.completedAt === expected.completedAt &&
    actual.reminders.morning.enabled === expected.reminders.morning.enabled &&
    actual.reminders.morning.minuteOfDay === expected.reminders.morning.minuteOfDay &&
    actual.reminders.evening.enabled === expected.reminders.evening.enabled &&
    actual.reminders.evening.minuteOfDay === expected.reminders.evening.minuteOfDay
  );
}

/** 全部测量与个人偏好一起提交；本机权限观察不能从备份覆盖。 */
export async function commitRestoreBackup(prepared: PreparedRestore): Promise<void> {
  if (!isSettingsDraftValid(prepared.settings)) {
    throw new RestoreError('write');
  }

  const database = await getSettingsDatabase();
  const settings = prepared.settings;

  try {
    await database.withExclusiveTransactionAsync(async (transaction) => {
      const current = await readSettingsFromDatabase(transaction);

      if (!current) {
        throw new RestoreError('write');
      }

      await replaceWeightRecordsInTransaction({ database: transaction, records: prepared.records });

      await transaction.runAsync(
        `UPDATE app_settings SET language_preference = ?, weight_unit = ?, height_cm = ?,
          goal_weight_grams = ?, morning_reminder_enabled = ?, morning_reminder_minute = ?,
          evening_reminder_enabled = ?, evening_reminder_minute = ?, onboarding_completed_at = ?,
          notification_sync_state = 'pending', notification_synced_at = NULL, updated_at = ?
          WHERE id = 1`,
        settings.language,
        settings.weightUnit,
        settings.heightCm,
        settings.goalWeightGrams,
        Number(settings.reminders.morning.enabled),
        settings.reminders.morning.minuteOfDay,
        Number(settings.reminders.evening.enabled),
        settings.reminders.evening.minuteOfDay,
        settings.completedAt,
        Math.max(Date.now(), current.updatedAt + 1),
      );

      const actual = await readSettingsFromDatabase(transaction);

      const recordsMatch = await restoredWeightRecordsMatch({
        database: transaction,
        records: prepared.records,
      });

      if (!recordsMatch || !restoredSettingsMatch({ actual, expected: settings })) {
        throw new RestoreError('write');
      }
    });
  } catch {
    // Expo 在 COMMIT 后关闭事务连接仍可能报错，先确认目标事实，避免把成功当失败重做覆盖。
    if (!(await confirmRestoreBackup(prepared))) {
      throw new RestoreError('write');
    }
  }
}

/** 对不确定提交只做读取确认，绝不在重试按钮中再次删除数据。 */
export async function confirmRestoreBackup(prepared: PreparedRestore): Promise<boolean> {
  try {
    const database = await getSettingsDatabase();
    let matches = false;

    await database.withExclusiveTransactionAsync(async (transaction) => {
      const actual = await readSettingsFromDatabase(transaction);

      const recordsMatch = await restoredWeightRecordsMatch({
        database: transaction,
        records: prepared.records,
      });

      matches = recordsMatch && restoredSettingsMatch({ actual, expected: prepared.settings });
    });

    return matches;
  } catch {
    throw new RestoreError('refresh');
  }
}
