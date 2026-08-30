import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { routes } from '@/shared/constants/routes';

export function useInitialSetupPage() {
  const router = useRouter();
  const [morningReminderEnabled, setMorningReminderEnabled] = useState(true);
  const [eveningReminderEnabled, setEveningReminderEnabled] = useState(true);

  const handleTargetWeightPress = useCallback(() => {
    router.push(routes.targetWeight);
  }, [router]);

  const handleStartRecordingPress = useCallback(() => {
    router.replace(routes.today);
  }, [router]);

  return {
    eveningReminderEnabled,
    handleStartRecordingPress,
    handleTargetWeightPress,
    morningReminderEnabled,
    setEveningReminderEnabled,
    setMorningReminderEnabled,
  };
}
