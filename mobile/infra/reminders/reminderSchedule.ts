import type { AppReminderPeriod, AppSettings } from '@/infra/app-data/appDataTypes';
import { getReminderEnabled, getReminderTime } from '@/infra/app-data/reminderPreferences';
import { normalizeReminderTime, parseReminderTime } from '@/infra/app-data/reminderTime';

import {
  cancelReminderNotification,
  configureReminderNotificationChannel,
  getReminderNotificationPermissionState,
  scheduleReminderNotification,
} from './expoReminderNotificationAdapter';
import { getReminderNotificationContent } from './reminderNotificationMessages';
import type { ReminderNotificationLocale } from './reminderNotificationTypes';

export async function scheduleReminder(
  period: AppReminderPeriod,
  reminderTime: string,
  locale: ReminderNotificationLocale,
): Promise<void> {
  const normalizedReminderTime = normalizeReminderTime(reminderTime);
  const parsedReminderTime = parseReminderTime(normalizedReminderTime);

  await configureReminderNotificationChannel(locale);
  await scheduleReminderNotification({
    content: getReminderNotificationContent(locale, period),
    hour: parsedReminderTime.hour,
    minute: parsedReminderTime.minute,
    period,
  });
}

export async function applyPersistedSchedule(
  settings: AppSettings,
  period: AppReminderPeriod,
  locale: ReminderNotificationLocale,
): Promise<void> {
  if (!settings.onboardingCompleted || !getReminderEnabled(settings, period)) {
    await cancelReminderNotification(period);
    return;
  }

  const permissionState = await getReminderNotificationPermissionState(locale);

  if (permissionState !== 'granted') {
    await cancelReminderNotification(period);
    return;
  }

  await scheduleReminder(period, getReminderTime(settings, period), locale);
}

export async function restorePersistedScheduleAfterFailure(
  operationError: unknown,
  settings: AppSettings,
  period: AppReminderPeriod,
  locale: ReminderNotificationLocale,
): Promise<never> {
  try {
    await applyPersistedSchedule(settings, period, locale);
  } catch (restorationError: unknown) {
    throw new AggregateError(
      [operationError, restorationError],
      'Unable to restore the previous reminder notification schedule',
    );
  }

  throw operationError;
}
