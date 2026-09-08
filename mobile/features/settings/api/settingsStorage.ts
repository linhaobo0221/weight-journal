import type { SQLiteDatabase } from 'expo-sqlite';
import { getSettingsDatabase } from '@/features/settings/api/settingsDatabase';
import {
  type GoalWeightCommand,
  type GoalWeightSaveResult,
  isGoalWeightCommandValid,
} from '@/features/settings/model/goalWeight';
import {
  type HeightCommand,
  type HeightSaveResult,
  isHeightCommandValid,
} from '@/features/settings/model/height';
import {
  isLanguagePreferenceCommandValid,
  type LanguagePreferenceCommand,
  type LanguagePreferenceSaveResult,
} from '@/features/settings/model/languagePreference';
import {
  isReminderTimeCommandValid,
  type ReminderTimeCommand,
  type ReminderTimeSaveResult,
} from '@/features/settings/model/reminderTime';
import {
  authorizationStates,
  isSettingsDraftValid,
  type NotificationPermission,
  type NotificationSyncState,
  type PermissionChoice,
  type ReminderEnabledCommand,
  type SettingsDraft,
  type UserSettings,
} from '@/features/settings/model/userSettings';
import {
  isWeightUnitCommandValid,
  type WeightUnitCommand,
  type WeightUnitSaveResult,
} from '@/features/settings/model/weightUnit';

type SettingsRow = {
  id: number;
  language_preference: SettingsDraft['language'];
  weight_unit: SettingsDraft['weightUnit'];
  height_cm: number | null;
  goal_weight_grams: number | null;
  morning_reminder_enabled: number;
  morning_reminder_minute: number;
  evening_reminder_enabled: number;
  evening_reminder_minute: number;
  notification_authorization: NotificationPermission['authorization'];
  notification_allowed: number | null;
  notification_can_ask_again: number | null;
  notification_last_choice: PermissionChoice;
  notification_checked_at: number | null;
  notification_sync_state: NotificationSyncState;
  notification_synced_at: number | null;
  onboarding_completed_at: number;
  updated_at: number;
};

function decodeNullableBoolean(value: number | null): boolean | null {
  return value === null ? null : value === 1;
}

function isOptionalTimestamp(value: number | null): boolean {
  return value === null || (Number.isSafeInteger(value) && value > 0);
}

function decodeSettings(row: SettingsRow): UserSettings {
  const settings: UserSettings = {
    language: row.language_preference,
    weightUnit: row.weight_unit,
    heightCm: row.height_cm,
    goalWeightGrams: row.goal_weight_grams,

    reminders: {
      morning: {
        enabled: row.morning_reminder_enabled === 1,
        minuteOfDay: row.morning_reminder_minute,
      },

      evening: {
        enabled: row.evening_reminder_enabled === 1,
        minuteOfDay: row.evening_reminder_minute,
      },
    },

    notification: {
      authorization: row.notification_authorization,
      allowed: decodeNullableBoolean(row.notification_allowed),
      canAskAgain: decodeNullableBoolean(row.notification_can_ask_again),
      checkedAt: row.notification_checked_at,
      lastChoice: row.notification_last_choice,
      syncState: row.notification_sync_state,
      syncedAt: row.notification_synced_at,
    },

    completedAt: row.onboarding_completed_at,
    updatedAt: row.updated_at,
  };

  if (
    row.id !== 1 ||
    !isSettingsDraftValid(settings) ||
    ![0, 1].includes(row.morning_reminder_enabled) ||
    ![0, 1].includes(row.evening_reminder_enabled) ||
    ![null, 0, 1].includes(row.notification_allowed) ||
    ![null, 0, 1].includes(row.notification_can_ask_again) ||
    !authorizationStates.includes(row.notification_authorization) ||
    !['requested', 'skipped'].includes(row.notification_last_choice) ||
    !['pending', 'synced', 'error'].includes(row.notification_sync_state) ||
    !isOptionalTimestamp(row.notification_checked_at) ||
    !isOptionalTimestamp(row.notification_synced_at) ||
    !Number.isSafeInteger(settings.completedAt) ||
    settings.completedAt <= 0 ||
    !Number.isSafeInteger(settings.updatedAt) ||
    settings.updatedAt <= 0
  ) {
    throw new Error('INVALID_SAVED_SETTINGS');
  }

  return settings;
}

export async function readSettings(): Promise<UserSettings | null> {
  const db = await getSettingsDatabase();

  return readSettingsFromDatabase(db);
}

/** 备份读取复用已有解码合同，并由调用方提供同一事务连接。 */
export async function readSettingsFromDatabase(
  database: SQLiteDatabase,
): Promise<UserSettings | null> {
  const row = await database.getFirstAsync<SettingsRow>('SELECT * FROM app_settings WHERE id = 1');

  return row ? decodeSettings(row) : null;
}

/** 语言和提醒待更新状态一起提交，其他设置与原始记录保持各自的事实。 */
export async function persistLanguagePreference(
  command: LanguagePreferenceCommand,
): Promise<LanguagePreferenceSaveResult> {
  if (!isLanguagePreferenceCommandValid(command)) {
    throw new Error('INVALID_LANGUAGE_PREFERENCE_COMMAND');
  }

  const db = await getSettingsDatabase();
  let conflict = false;

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<SettingsRow>('SELECT * FROM app_settings WHERE id = 1');

    if (!row) {
      throw new Error('MISSING_SAVED_SETTINGS');
    }

    const saved = decodeSettings(row);

    // 同次保存的回读失败后，重试不重新改写已提交偏好。
    if (saved.language === command.languagePreference) {
      return;
    }

    if (saved.language !== command.expectedLanguagePreference) {
      conflict = true;

      return;
    }

    await txn.runAsync(
      `UPDATE app_settings SET language_preference = ?, notification_sync_state = 'pending',
        notification_synced_at = NULL, updated_at = ? WHERE id = 1`,
      command.languagePreference,
      Date.now(),
    );
  });

  if (conflict) {
    return { kind: 'conflict' };
  }

  const saved = await readSettings();

  if (!saved || saved.language !== command.languagePreference) {
    throw new Error('UNCONFIRMED_LANGUAGE_PREFERENCE_SAVE');
  }

  return { kind: 'saved', settings: saved };
}

/** 只更新显示单位，历史和目标的整数克不能被显示舍入反复改写。 */
export async function persistWeightUnit(command: WeightUnitCommand): Promise<WeightUnitSaveResult> {
  if (!isWeightUnitCommandValid(command)) {
    throw new Error('INVALID_WEIGHT_UNIT_COMMAND');
  }

  const db = await getSettingsDatabase();
  let conflict = false;

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<SettingsRow>('SELECT * FROM app_settings WHERE id = 1');

    if (!row) {
      throw new Error('MISSING_SAVED_SETTINGS');
    }

    const saved = decodeSettings(row);

    // 上次 COMMIT 后确认失败时，重试同一单位不重复改写。
    if (saved.weightUnit === command.weightUnit) {
      return;
    }

    if (saved.weightUnit !== command.expectedWeightUnit) {
      conflict = true;

      return;
    }

    await txn.runAsync(
      'UPDATE app_settings SET weight_unit = ?, updated_at = ? WHERE id = 1',
      command.weightUnit,
      Date.now(),
    );
  });

  if (conflict) {
    return { kind: 'conflict' };
  }

  const saved = await readSettings();

  if (!saved || saved.weightUnit !== command.weightUnit) {
    throw new Error('UNCONFIRMED_WEIGHT_UNIT_SAVE');
  }

  return { kind: 'saved', settings: saved };
}

/** 仅核对和更新身高，独立的目标、提醒及权限刷新不能被整行覆盖。 */
export async function persistHeight(command: HeightCommand): Promise<HeightSaveResult> {
  if (!isHeightCommandValid(command)) {
    throw new Error('INVALID_HEIGHT_COMMAND');
  }

  const db = await getSettingsDatabase();
  let conflict = false;

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<SettingsRow>('SELECT * FROM app_settings WHERE id = 1');

    if (!row) {
      throw new Error('MISSING_SAVED_SETTINGS');
    }

    const saved = decodeSettings(row);

    // COMMIT 后回读或快照发布中断时，重试同一命令不再次改写身高。
    if (saved.heightCm === command.heightCm) {
      return;
    }

    if (saved.heightCm !== command.expectedHeightCm) {
      conflict = true;

      return;
    }

    await txn.runAsync(
      'UPDATE app_settings SET height_cm = ?, updated_at = ? WHERE id = 1',
      command.heightCm,
      Date.now(),
    );
  });

  if (conflict) {
    return { kind: 'conflict' };
  }

  const saved = await readSettings();

  if (!saved || saved.heightCm !== command.heightCm) {
    throw new Error('UNCONFIRMED_HEIGHT_SAVE');
  }

  return { kind: 'saved', settings: saved };
}

/** 目标和单位按会话原值核对；权限观察刷新不能造成无关冲突或被本次修改覆盖。 */
export async function persistGoalWeight(command: GoalWeightCommand): Promise<GoalWeightSaveResult> {
  if (!isGoalWeightCommandValid(command)) {
    throw new Error('INVALID_GOAL_WEIGHT_COMMAND');
  }

  const db = await getSettingsDatabase();
  let conflict = false;

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<SettingsRow>('SELECT * FROM app_settings WHERE id = 1');

    if (!row) {
      throw new Error('MISSING_SAVED_SETTINGS');
    }

    const saved = decodeSettings(row);

    if (saved.weightUnit !== command.weightUnit) {
      conflict = true;

      return;
    }

    // 上次 COMMIT 成功但回读中断时，重试同一目标不再次改写设置。
    if (saved.goalWeightGrams === command.goalWeightGrams) {
      return;
    }

    if (saved.goalWeightGrams !== command.expectedGoalWeightGrams) {
      conflict = true;

      return;
    }

    await txn.runAsync(
      'UPDATE app_settings SET goal_weight_grams = ?, updated_at = ? WHERE id = 1',
      command.goalWeightGrams,
      Date.now(),
    );
  });

  if (conflict) {
    return { kind: 'conflict' };
  }

  const saved = await readSettings();

  if (
    !saved ||
    saved.goalWeightGrams !== command.goalWeightGrams ||
    saved.weightUnit !== command.weightUnit
  ) {
    throw new Error('UNCONFIRMED_GOAL_WEIGHT_SAVE');
  }

  return { kind: 'saved', settings: saved };
}

/** 时间与通知待协调状态原子提交，不覆盖开关、另一时段或权限观察。 */
export async function persistReminderTime(
  command: ReminderTimeCommand,
): Promise<ReminderTimeSaveResult> {
  if (!isReminderTimeCommandValid(command)) {
    throw new Error('INVALID_REMINDER_TIME_COMMAND');
  }

  const db = await getSettingsDatabase();
  let conflict = false;

  const column =
    command.period === 'morning' ? 'morning_reminder_minute' : 'evening_reminder_minute';

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<SettingsRow>('SELECT * FROM app_settings WHERE id = 1');

    if (!row) {
      throw new Error('MISSING_SAVED_SETTINGS');
    }

    const saved = decodeSettings(row);
    const minuteOfDay = saved.reminders[command.period].minuteOfDay;

    // 回读或快照发布失败后的同命令重试，不重复改写已提交的时间。
    if (minuteOfDay === command.minuteOfDay) {
      return;
    }

    if (minuteOfDay !== command.expectedMinuteOfDay) {
      conflict = true;

      return;
    }

    // 列名仅取已验证时段的固定映射；值通过参数绑定，系统排程留在事务外。
    await txn.runAsync(
      `UPDATE app_settings SET ${column} = ?, notification_sync_state = 'pending',
        notification_synced_at = NULL, updated_at = ? WHERE id = 1`,
      command.minuteOfDay,
      Date.now(),
    );
  });

  if (conflict) {
    return { kind: 'conflict' };
  }

  const saved = await readSettings();

  if (!saved || saved.reminders[command.period].minuteOfDay !== command.minuteOfDay) {
    throw new Error('UNCONFIRMED_REMINDER_TIME_SAVE');
  }

  return { kind: 'saved', settings: saved };
}

/** 独立设置只修改本次偏好；重试提交同一目标值，不再次反转开关。 */
export async function persistReminderEnabled(
  command: ReminderEnabledCommand,
): Promise<UserSettings> {
  if (!['morning', 'evening'].includes(command.period) || typeof command.enabled !== 'boolean') {
    throw new Error('INVALID_REMINDER_COMMAND');
  }

  const db = await getSettingsDatabase();

  const column =
    command.period === 'morning' ? 'morning_reminder_enabled' : 'evening_reminder_enabled';

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<SettingsRow>('SELECT * FROM app_settings WHERE id = 1');

    if (!row) {
      throw new Error('MISSING_SAVED_SETTINGS');
    }

    const saved = decodeSettings(row);

    if (saved.reminders[command.period].enabled === command.enabled) {
      return;
    }

    // 列名仅取已校验时段的固定映射；权限和两个时间字段均不被偏好修改覆盖。
    await txn.runAsync(
      `UPDATE app_settings SET ${column} = ?, notification_sync_state = 'pending',
        notification_synced_at = NULL, updated_at = ? WHERE id = 1`,
      Number(command.enabled),
      Date.now(),
    );
  });

  const saved = await readSettings();

  if (!saved || saved.reminders[command.period].enabled !== command.enabled) {
    throw new Error('UNCONFIRMED_REMINDER_SAVE');
  }

  return saved;
}

/** COMMIT 是引导完成边界；重试不覆盖已经完成的设置。 */
export async function persistInitialSettings(
  draft: SettingsDraft,
  permission: NotificationPermission,
  choice: PermissionChoice,
): Promise<UserSettings> {
  if (!isSettingsDraftValid(draft)) {
    throw new Error('INVALID_SETTINGS_DRAFT');
  }

  const db = await getSettingsDatabase();

  await db.withExclusiveTransactionAsync(async (txn) => {
    const existing = await txn.getFirstAsync<SettingsRow>(
      'SELECT * FROM app_settings WHERE id = 1',
    );

    if (existing) {
      decodeSettings(existing);

      return;
    }

    const now = Date.now();

    await txn.runAsync(
      `INSERT INTO app_settings (
      id, language_preference, weight_unit, height_cm, goal_weight_grams,
      morning_reminder_enabled, morning_reminder_minute, evening_reminder_enabled, evening_reminder_minute,
      notification_authorization, notification_allowed, notification_can_ask_again,
      notification_last_choice, notification_checked_at, onboarding_completed_at, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      draft.language,
      draft.weightUnit,
      draft.heightCm,
      draft.goalWeightGrams,
      Number(draft.reminders.morning.enabled),
      draft.reminders.morning.minuteOfDay,
      Number(draft.reminders.evening.enabled),
      draft.reminders.evening.minuteOfDay,
      permission.authorization,
      permission.allowed === null ? null : Number(permission.allowed),
      permission.canAskAgain === null ? null : Number(permission.canAskAgain),
      choice,
      permission.checkedAt,
      now,
      now,
    );
  });

  const saved = await readSettings();

  if (!saved) {
    throw new Error('MISSING_COMMITTED_SETTINGS');
  }

  return saved;
}

/** 只允许 UPDATE；前台权限核对不能创建引导完成行。 */
export async function updateNotificationObservation(
  permission: NotificationPermission,
  syncState: NotificationSyncState,
): Promise<void> {
  const db = await getSettingsDatabase();
  const now = Date.now();

  await db.runAsync(
    `UPDATE app_settings SET
    notification_authorization = ?, notification_allowed = ?, notification_can_ask_again = ?,
    notification_checked_at = ?, notification_sync_state = ?, notification_synced_at = ?, updated_at = ?
    WHERE id = 1`,
    permission.authorization,
    permission.allowed === null ? null : Number(permission.allowed),
    permission.canAskAgain === null ? null : Number(permission.canAskAgain),
    permission.checkedAt,
    syncState,
    syncState === 'synced' ? now : null,
    now,
  );
}
