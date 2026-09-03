import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import type { AppSettings } from '@/infra/app-data/appDataTypes';
import {
  type ReminderNotificationLocale,
  reminderService,
} from '@/infra/reminders/reminderService';
import { routes } from '@/shared/constants/routes';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useNotificationPermissionFeedback } from '@/shared/hooks/useNotificationPermissionFeedback';

export function useInitialSetupPage(
  initialSettings: AppSettings,
  locale: ReminderNotificationLocale,
) {
  const router = useRouter();
  const { showPermissionUnavailable, showSchedulingError } =
    useNotificationPermissionFeedback(locale);
  const { run } = useAsyncOperation();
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

  const handleHeightPress = useCallback(() => router.push(routes.height), [router]);
  const handleLanguagePress = useCallback(() => router.push(routes.appLanguage), [router]);

  const handleStartRecordingPress = useCallback(async () => {
    await run(
      'saving',
      () =>
        reminderService.completeOnboarding({
          locale,
          reminderPreferences: { eveningReminderEnabled, morningReminderEnabled },
        }),
      {
        lockOnSuccess: true,
        onSuccess: (result) => {
          setEveningReminderEnabled(result.eveningReminderEnabled);
          setMorningReminderEnabled(result.morningReminderEnabled);
          showPermissionUnavailable(result.permissionState);
          router.replace(routes.today);
        },
        onError: showSchedulingError,
      },
    );
  }, [
    eveningReminderEnabled,
    locale,
    morningReminderEnabled,
    router,
    run,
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
    handleHeightPress,
    handleLanguagePress,
    morningReminderEnabled,
    setEveningReminderEnabled,
    setMorningReminderEnabled,
    targetWeight: initialSettings.targetWeight,
  };
}
