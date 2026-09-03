import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { getRecordingDateKey } from '@/infra/app-data/recordingDay';
import { routes } from '@/shared/constants/routes';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';

import { getTodayGreetingKey } from '../utils/getTodayGreetingKey';

export function useTodayPage() {
  const router = useRouter();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const recordingDateKey = getRecordingDateKey(currentDate, timeZone);
  const greetingKey = getTodayGreetingKey(currentDate, timeZone);

  const handleMorningWeightPress = useCallback(() => {
    router.push(routes.morningWeight(recordingDateKey));
  }, [recordingDateKey, router]);

  const handleEveningWeightPress = useCallback(() => {
    router.push(routes.eveningWeight(recordingDateKey));
  }, [recordingDateKey, router]);

  const handleGoalWeightPress = useCallback(() => {
    router.push(routes.targetWeight);
  }, [router]);

  return {
    currentDate,
    greetingKey,
    handleEveningWeightPress,
    handleGoalWeightPress,
    handleMorningWeightPress,
    recordingDateKey,
    timeZone,
  };
}
