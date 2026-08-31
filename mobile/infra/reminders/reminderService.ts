import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type {
  AppReminderPeriod,
  AppSettings,
  CompleteOnboardingInput,
} from '@/infra/app-data/appDataTypes';
import { normalizeReminderTime, parseReminderTime } from '@/infra/app-data/reminderTime';

import {
  cancelReminderNotification,
  configureReminderNotificationChannel,
  configureReminderNotificationPresentation,
  consumeInitialReminderNotificationOpen,
  getReminderNotificationPermissionState,
  requestReminderNotificationPermission,
  scheduleReminderNotification,
  subscribeToReminderNotificationOpen,
} from './expoReminderNotificationAdapter';
import { getReminderNotificationContent } from './reminderNotificationMessages';
import type {
  OnboardingReminderResult,
  ReminderEnabledUpdateResult,
  ReminderNotificationLocale,
  ReminderTimeUpdateResult,
} from './reminderNotificationTypes';

const REMINDER_PERIODS = ['morning', 'evening'] as const satisfies readonly AppReminderPeriod[];

let operationTail: Promise<void> = Promise.resolve();

configureReminderNotificationPresentation();

function runSerially<Result>(operation: () => Promise<Result>): Promise<Result> {
  const result = operationTail.then(operation, operation);
  operationTail = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

function getReminderEnabled(settings: AppSettings, period: AppReminderPeriod): boolean {
  return period === 'morning' ? settings.morningReminderEnabled : settings.eveningReminderEnabled;
}

function getReminderTime(settings: AppSettings, period: AppReminderPeriod): string {
  return period === 'morning' ? settings.morningReminderTime : settings.eveningReminderTime;
}

async function scheduleReminder(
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

async function applyPersistedSchedule(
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

async function restorePersistedScheduleAfterFailure(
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

async function setReminderEnabled(input: {
  enabled: boolean;
  locale: ReminderNotificationLocale;
  period: AppReminderPeriod;
}): Promise<ReminderEnabledUpdateResult> {
  const settings = await appDataRepository.loadSettings();
  const reminderTime = getReminderTime(settings, input.period);

  if (!input.enabled) {
    await cancelReminderNotification(input.period);

    try {
      await appDataRepository.saveReminderPreference(input.period, {
        enabled: false,
        reminderTime,
      });
    } catch (error: unknown) {
      return restorePersistedScheduleAfterFailure(error, settings, input.period, input.locale);
    }

    return { enabled: false, permissionState: null };
  }

  const permissionState = await requestReminderNotificationPermission(input.locale);

  if (permissionState !== 'granted') {
    await cancelReminderNotification(input.period);
    await appDataRepository.saveReminderPreference(input.period, {
      enabled: false,
      reminderTime,
    });
    return { enabled: false, permissionState };
  }

  try {
    await scheduleReminder(input.period, reminderTime, input.locale);
    await appDataRepository.saveReminderPreference(input.period, {
      enabled: true,
      reminderTime,
    });
  } catch (error: unknown) {
    return restorePersistedScheduleAfterFailure(error, settings, input.period, input.locale);
  }

  return { enabled: true, permissionState };
}

async function saveReminderTime(input: {
  locale: ReminderNotificationLocale;
  period: AppReminderPeriod;
  reminderTime: string;
}): Promise<ReminderTimeUpdateResult> {
  const settings = await appDataRepository.loadSettings();
  const normalizedReminderTime = normalizeReminderTime(input.reminderTime);
  const reminderEnabled = getReminderEnabled(settings, input.period);

  if (!settings.onboardingCompleted || !reminderEnabled) {
    await appDataRepository.saveReminderPreference(input.period, {
      enabled: reminderEnabled,
      reminderTime: normalizedReminderTime,
    });
    return { permissionState: null, reminderTime: normalizedReminderTime };
  }

  const permissionState = await requestReminderNotificationPermission(input.locale);

  if (permissionState !== 'granted') {
    await cancelReminderNotification(input.period);
    await appDataRepository.saveReminderPreference(input.period, {
      enabled: false,
      reminderTime: normalizedReminderTime,
    });
    return { permissionState, reminderTime: normalizedReminderTime };
  }

  try {
    await scheduleReminder(input.period, normalizedReminderTime, input.locale);
    await appDataRepository.saveReminderPreference(input.period, {
      enabled: true,
      reminderTime: normalizedReminderTime,
    });
  } catch (error: unknown) {
    return restorePersistedScheduleAfterFailure(error, settings, input.period, input.locale);
  }

  return { permissionState, reminderTime: normalizedReminderTime };
}

async function completeOnboarding(input: {
  locale: ReminderNotificationLocale;
  reminderPreferences: CompleteOnboardingInput;
}): Promise<OnboardingReminderResult> {
  const settings = await appDataRepository.loadSettings();
  const anyReminderEnabled =
    input.reminderPreferences.morningReminderEnabled ||
    input.reminderPreferences.eveningReminderEnabled;
  const permissionState = anyReminderEnabled
    ? await requestReminderNotificationPermission(input.locale)
    : null;
  const remindersCanBeEnabled = permissionState === null || permissionState === 'granted';
  const finalReminderPreferences: CompleteOnboardingInput = {
    eveningReminderEnabled:
      remindersCanBeEnabled && input.reminderPreferences.eveningReminderEnabled,
    morningReminderEnabled:
      remindersCanBeEnabled && input.reminderPreferences.morningReminderEnabled,
  };

  try {
    for (const period of REMINDER_PERIODS) {
      const enabled =
        period === 'morning'
          ? finalReminderPreferences.morningReminderEnabled
          : finalReminderPreferences.eveningReminderEnabled;

      if (enabled) {
        await scheduleReminder(period, getReminderTime(settings, period), input.locale);
      } else {
        await cancelReminderNotification(period);
      }
    }

    await appDataRepository.completeOnboarding(finalReminderPreferences);
  } catch (error: unknown) {
    try {
      for (const period of REMINDER_PERIODS) {
        await applyPersistedSchedule(settings, period, input.locale);
      }
    } catch (restorationError: unknown) {
      throw new AggregateError(
        [error, restorationError],
        'Unable to restore reminder notifications after onboarding failed',
      );
    }

    throw error;
  }

  return {
    eveningReminderEnabled: finalReminderPreferences.eveningReminderEnabled,
    morningReminderEnabled: finalReminderPreferences.morningReminderEnabled,
    permissionState,
  };
}

async function reconcile(locale: ReminderNotificationLocale): Promise<void> {
  const settings = await appDataRepository.loadSettings();
  await configureReminderNotificationChannel(locale);

  if (!settings.onboardingCompleted) {
    for (const period of REMINDER_PERIODS) {
      await cancelReminderNotification(period);
    }
    return;
  }

  const permissionState = await getReminderNotificationPermissionState(locale);

  for (const period of REMINDER_PERIODS) {
    if (permissionState === 'granted' && getReminderEnabled(settings, period)) {
      await scheduleReminder(period, getReminderTime(settings, period), locale);
    } else {
      await cancelReminderNotification(period);
    }
  }

  if (permissionState !== 'granted') {
    for (const period of REMINDER_PERIODS) {
      if (!getReminderEnabled(settings, period)) {
        continue;
      }

      await appDataRepository.saveReminderPreference(period, {
        enabled: false,
        reminderTime: getReminderTime(settings, period),
      });
    }
  }
}

export const reminderService = {
  completeOnboarding(input: {
    locale: ReminderNotificationLocale;
    reminderPreferences: CompleteOnboardingInput;
  }) {
    return runSerially(() => completeOnboarding(input));
  },

  consumeInitialNotificationOpen: consumeInitialReminderNotificationOpen,

  reconcile(locale: ReminderNotificationLocale) {
    return runSerially(() => reconcile(locale));
  },

  saveReminderTime(input: {
    locale: ReminderNotificationLocale;
    period: AppReminderPeriod;
    reminderTime: string;
  }) {
    return runSerially(() => saveReminderTime(input));
  },

  setReminderEnabled(input: {
    enabled: boolean;
    locale: ReminderNotificationLocale;
    period: AppReminderPeriod;
  }) {
    return runSerially(() => setReminderEnabled(input));
  },

  subscribeToNotificationOpen: subscribeToReminderNotificationOpen,
};

export type {
  ReminderNotificationLocale,
  ReminderNotificationOpen,
  ReminderNotificationPermissionState,
} from './reminderNotificationTypes';
