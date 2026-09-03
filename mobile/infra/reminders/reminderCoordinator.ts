import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppReminderPeriod, CompleteOnboardingInput } from '@/infra/app-data/appDataTypes';
import { resolveAppLanguage } from '@/infra/app-data/profileSettings';
import {
  getReminderEnabled,
  getReminderTime,
  REMINDER_PERIODS,
} from '@/infra/app-data/reminderPreferences';
import { normalizeReminderTime } from '@/infra/app-data/reminderTime';
import { SerialTaskQueue } from '@/shared/utils/serialTaskQueue';

import {
  cancelReminderNotification,
  configureReminderNotificationChannel,
  getReminderNotificationPermissionState,
  requestReminderNotificationPermission,
} from './expoReminderNotificationAdapter';
import type {
  OnboardingReminderResult,
  ReminderEnabledUpdateResult,
  ReminderNotificationLocale,
  ReminderTimeUpdateResult,
} from './reminderNotificationTypes';
import {
  applyPersistedSchedule,
  restorePersistedScheduleAfterFailure,
  scheduleReminder,
} from './reminderSchedule';

/** One owner for permission, scheduling, persistence and compensation in request order. */
export class ReminderCoordinator {
  private readonly queue = new SerialTaskQueue();

  setReminderEnabled(input: {
    enabled: boolean;
    locale: ReminderNotificationLocale;
    period: AppReminderPeriod;
  }): Promise<ReminderEnabledUpdateResult> {
    return this.queue.run(async () => {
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
    });
  }

  saveReminderTime(input: {
    locale: ReminderNotificationLocale;
    period: AppReminderPeriod;
    reminderTime: string;
  }): Promise<ReminderTimeUpdateResult> {
    return this.queue.run(async () => {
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
    });
  }

  completeOnboarding(input: {
    locale: ReminderNotificationLocale;
    reminderPreferences: CompleteOnboardingInput;
  }): Promise<OnboardingReminderResult> {
    return this.queue.run(async () => {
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
          const enabled = getReminderEnabled(finalReminderPreferences, period);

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
    });
  }

  reconcile(systemLanguageCode: string | null): Promise<void> {
    return this.queue.run(async () => {
      const settings = await appDataRepository.loadSettings();
      const locale = resolveAppLanguage(systemLanguageCode, settings.languagePreference);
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
    });
  }
}
