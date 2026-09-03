import type { AppReminderPeriod, CompleteOnboardingInput } from '@/infra/app-data/appDataTypes';

import {
  configureReminderNotificationPresentation,
  consumeInitialReminderNotificationOpen,
  subscribeToReminderNotificationOpen,
} from './expoReminderNotificationAdapter';
import { ReminderCoordinator } from './reminderCoordinator';
import type { ReminderNotificationLocale } from './reminderNotificationTypes';

const coordinator = new ReminderCoordinator();

export const reminderService = {
  initialize: configureReminderNotificationPresentation,

  completeOnboarding(input: {
    locale: ReminderNotificationLocale;
    reminderPreferences: CompleteOnboardingInput;
  }) {
    return coordinator.completeOnboarding(input);
  },

  consumeInitialNotificationOpen: consumeInitialReminderNotificationOpen,

  /** Resolves the latest stored preference when the serialized operation starts. */
  reconcile(systemLanguageCode: string | null) {
    return coordinator.reconcile(systemLanguageCode);
  },

  saveReminderTime(input: {
    locale: ReminderNotificationLocale;
    period: AppReminderPeriod;
    reminderTime: string;
  }) {
    return coordinator.saveReminderTime(input);
  },

  setReminderEnabled(input: {
    enabled: boolean;
    locale: ReminderNotificationLocale;
    period: AppReminderPeriod;
  }) {
    return coordinator.setReminderEnabled(input);
  },

  subscribeToNotificationOpen: subscribeToReminderNotificationOpen,
};

export type {
  ReminderNotificationLocale,
  ReminderNotificationOpen,
  ReminderNotificationPermissionState,
} from './reminderNotificationTypes';
