import { getSettingsDatabase } from '@/features/settings/api/settingsDatabase';
import {
  authorizationStates,
  isSettingsDraftValid,
  type NotificationPermission,
  type NotificationSyncState,
  type PermissionChoice,
  type SettingsDraft,
  type UserSettings,
} from '@/features/settings/model/userSettings';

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

function decodeNullableBoolean(value: number | null) {
  return value === null ? null : value === 1;
}

function isOptionalTimestamp(value: number | null) {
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
  const row = await db.getFirstAsync<SettingsRow>('SELECT * FROM app_settings WHERE id = 1');

  return row ? decodeSettings(row) : null;
}

/** COMMIT is the completion boundary. Retrying never overwrites an already completed setup. */
export async function persistInitialSettings(
  draft: SettingsDraft,
  permission: NotificationPermission,
  choice: PermissionChoice,
): Promise<UserSettings> {
  if (!isSettingsDraftValid(draft)) throw new Error('INVALID_SETTINGS_DRAFT');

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

  if (!saved) throw new Error('MISSING_COMMITTED_SETTINGS');

  return saved;
}

/** UPDATE only: foreground permission observation cannot create an onboarding row. */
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
