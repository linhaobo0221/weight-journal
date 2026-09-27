import type { LanguagePreference } from '@/shared/i18n/language';
import type { WeightUnit } from '@/shared/utils/weight';

export type ReminderPeriod = 'morning' | 'evening';

export type ReminderPreference = { enabled: boolean; minuteOfDay: number };

export type ReminderEnabledCommand = {
  readonly period: ReminderPeriod;
  readonly enabled: boolean;
};

export type SettingsDraft = {
  language: LanguagePreference;
  weightUnit: WeightUnit;
  heightCm: number | null;
  goalWeightGrams: number | null;
  reminders: Record<ReminderPeriod, ReminderPreference>;
};

export const authorizationStates = [
  'unknown',
  'not_determined',
  'denied',
  'authorized',
  'provisional',
  'ephemeral',
] as const;

export type AuthorizationState = (typeof authorizationStates)[number];

export type PermissionChoice = 'requested' | 'skipped';

export type NotificationPermission = {
  authorization: AuthorizationState;
  allowed: boolean | null;
  canAskAgain: boolean | null;
  checkedAt: number | null;
};

export type NotificationSyncState = 'pending' | 'synced' | 'error';

export type UserSettings = SettingsDraft & {
  notification: NotificationPermission & {
    lastChoice: PermissionChoice;
    syncState: NotificationSyncState;
    syncedAt: number | null;
  };
  completedAt: number;
  updatedAt: number;
};

function isOptionalPositiveInteger(value: number | null): boolean {
  return value === null || (Number.isSafeInteger(value) && value > 0);
}

/** 跳过引导尚未申请系统权限；Android 通知渠道关闭则必须去设置，不能再次申请。 */
export function canRequestNotificationPermission(
  permission: Readonly<NotificationPermission>,
): boolean {
  return (
    permission.allowed === false &&
    permission.canAskAgain === true &&
    ['not_determined', 'denied'].includes(permission.authorization)
  );
}

/** 只校验技术不变量，不加入医学建议或推测的测量值。 */
export function isSettingsDraftValid(draft: SettingsDraft): boolean {
  return (
    ['system', 'zh-CN', 'ja', 'en'].includes(draft.language) &&
    ['kg', 'jin', 'lb'].includes(draft.weightUnit) &&
    isOptionalPositiveInteger(draft.heightCm) &&
    isOptionalPositiveInteger(draft.goalWeightGrams) &&
    Object.values(draft.reminders).length === 2 &&
    ['morning', 'evening'].every((period) => {
      const reminder = draft.reminders[period as ReminderPeriod];

      return (
        reminder &&
        typeof reminder.enabled === 'boolean' &&
        Number.isInteger(reminder.minuteOfDay) &&
        reminder.minuteOfDay >= 0 &&
        reminder.minuteOfDay < 1440
      );
    })
  );
}
