import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { useReadyAppData } from '@/features/app-data/context/AppDataContext';
import { useTargetWeight } from '@/features/target-weight/context/TargetWeightContext';
import { routes } from '@/shared/constants/routes';

export function useInitialSetupPage() {
  const router = useRouter();
  const { completeOnboarding, settings } = useReadyAppData();
  const { targetWeight } = useTargetWeight();
  const isSubmitting = useRef(false);
  const [morningReminderEnabled, setMorningReminderEnabled] = useState(
    settings.morningReminderEnabled,
  );
  const [eveningReminderEnabled, setEveningReminderEnabled] = useState(
    settings.eveningReminderEnabled,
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
      await completeOnboarding({ eveningReminderEnabled, morningReminderEnabled });
      router.replace(routes.today);
    } catch (error: unknown) {
      isSubmitting.current = false;
      throw error;
    }
  }, [completeOnboarding, eveningReminderEnabled, morningReminderEnabled, router]);

  return {
    eveningReminderEnabled,
    handleStartRecordingPress,
    handleTargetWeightPress,
    morningReminderEnabled,
    setEveningReminderEnabled,
    setMorningReminderEnabled,
    targetWeight,
  };
}
