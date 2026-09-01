import type { AppReminderPeriod } from '@/infra/app-data/appDataTypes';

export type ReminderNotificationLocale = 'en' | 'ja' | 'zh-CN';

export type ReminderNotificationPermissionState =
  | 'denied'
  | 'granted'
  | 'undetermined'
  | 'unavailable';

export type ReminderNotificationContent = {
  body: string;
  title: string;
};

export type ReminderNotificationOpen = {
  period: AppReminderPeriod;
};

export type ReminderPermissionAwareResult = {
  permissionState: ReminderNotificationPermissionState | null;
};

export type ReminderEnabledUpdateResult = ReminderPermissionAwareResult & {
  enabled: boolean;
};

export type ReminderTimeUpdateResult = ReminderPermissionAwareResult & {
  reminderTime: string;
};

export type OnboardingReminderResult = ReminderPermissionAwareResult & {
  eveningReminderEnabled: boolean;
  morningReminderEnabled: boolean;
};
