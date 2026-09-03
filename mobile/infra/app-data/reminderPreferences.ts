import type { AppReminderPeriod, AppSettings } from './appDataTypes';

export const REMINDER_PERIODS = ['morning', 'evening'] as const;

export function getReminderEnabled(
  settings: Pick<AppSettings, 'morningReminderEnabled' | 'eveningReminderEnabled'>,
  period: AppReminderPeriod,
): boolean {
  return period === 'morning' ? settings.morningReminderEnabled : settings.eveningReminderEnabled;
}

export function getReminderTime(
  settings: Pick<AppSettings, 'morningReminderTime' | 'eveningReminderTime'>,
  period: AppReminderPeriod,
): string {
  return period === 'morning' ? settings.morningReminderTime : settings.eveningReminderTime;
}
