import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppSettings } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';

export function useInitialSetupPage(initialSettings: AppSettings) {
  const router = useRouter();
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

  const handleStartRecordingPress = useCallback(async () => {
    if (isSubmitting.current) {
      return;
    }

    isSubmitting.current = true;

    try {
      await appDataRepository.completeOnboarding({
        eveningReminderEnabled,
        morningReminderEnabled,
      });
      router.replace(routes.today);
    } catch (error: unknown) {
      isSubmitting.current = false;
      throw error;
    }
  }, [eveningReminderEnabled, morningReminderEnabled, router]);

  return {
    eveningReminderEnabled,
    handleStartRecordingPress,
    handleTargetWeightPress,
    morningReminderEnabled,
    setEveningReminderEnabled,
    setMorningReminderEnabled,
    targetWeight: initialSettings.targetWeight,
  };
}
