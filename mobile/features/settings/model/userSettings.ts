import type { LanguagePreference } from '@/shared/i18n/language';
import type { WeightUnit } from '@/shared/utils/weight';

export type ReminderPeriod = 'morning' | 'evening';
export type ReminderPreference = { enabled: boolean; minuteOfDay: number };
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

/** Only technical invariants; no medical recommendations or inferred measurements. */
export function isSettingsDraftValid(draft: SettingsDraft): boolean {
  const optionalPositiveInteger = (value: number | null) =>
    value === null || (Number.isSafeInteger(value) && value > 0);
  return (
    ['system', 'zh-CN', 'ja', 'en'].includes(draft.language) &&
    ['kg', 'jin', 'lb'].includes(draft.weightUnit) &&
    optionalPositiveInteger(draft.heightCm) &&
    optionalPositiveInteger(draft.goalWeightGrams) &&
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
