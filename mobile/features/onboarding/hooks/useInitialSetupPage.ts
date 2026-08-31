import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import type { AppSettings } from '@/infra/app-data/appDataTypes';
import {
  type ReminderNotificationLocale,
  reminderService,
} from '@/infra/reminders/reminderService';
import { routes } from '@/shared/constants/routes';
import { useNotificationPermissionFeedback } from '@/shared/hooks/useNotificationPermissionFeedback';

export function useInitialSetupPage(
  initialSettings: AppSettings,
  locale: ReminderNotificationLocale,
) {
  const router = useRouter();
  const { showPermissionUnavailable, showSchedulingError } = useNotificationPermissionFeedback();
  const isSubmitting = useRef(false);
  const [morningReminderEnabled, setMorningReminderEnabled] = useState(
    initialSettings.morningReminderEnabled,
  );
  const [eveningReminderEnabled, setEveningReminderEnabled] = useState(
    initialSettings.eveningReminderEnabled,
  );

  const handleTargetWeightPress = useCallback(() => {
    router.push(routes.targetWeight);
  }, [router]);

  const handleMorningReminderTimePress = useCallback(() => {
    router.push(routes.morningReminderTime);
  }, [router]);

  const handleEveningReminderTimePress = useCallback(() => {
    router.push(routes.eveningReminderTime);
  }, [router]);

  const handleWeightUnitPress = useCallback(() => {
    router.push(routes.weightUnit);
  }, [router]);

  const handleStartRecordingPress = useCallback(async () => {
    if (isSubmitting.current) {
      return;
    }

    isSubmitting.current = true;

    try {
      const result = await reminderService.completeOnboarding({
        locale,
        reminderPreferences: {
          eveningReminderEnabled,
          morningReminderEnabled,
        },
      });
      setEveningReminderEnabled(result.eveningReminderEnabled);
      setMorningReminderEnabled(result.morningReminderEnabled);
      showPermissionUnavailable(result.permissionState);
      router.replace(routes.today);
    } catch {
      isSubmitting.current = false;
      showSchedulingError();
    }
  }, [
    eveningReminderEnabled,
    locale,
    morningReminderEnabled,
    router,
    showPermissionUnavailable,
    showSchedulingError,
  ]);

  return {
    eveningReminderEnabled,
    handleEveningReminderTimePress,
    handleMorningReminderTimePress,
    handleStartRecordingPress,
    handleTargetWeightPress,
    handleWeightUnitPress,
    morningReminderEnabled,
    setEveningReminderEnabled,
    setMorningReminderEnabled,
    targetWeight: initialSettings.targetWeight,
  };
}
