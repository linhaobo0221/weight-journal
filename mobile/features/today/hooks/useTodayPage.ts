import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { getRecordingDateKey } from '@/infra/app-data/recordingDay';
import { routes } from '@/shared/constants/routes';
import type { AppLocale } from '@/shared/constants/translations';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';

import { formatTodayDate } from '../utils/formatTodayDate';
import { getTodayGreetingKey } from '../utils/getTodayGreetingKey';

export function useTodayPage(locale: AppLocale) {
  const router = useRouter();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const recordingDateKey = getRecordingDateKey(currentDate, timeZone);
  const dateLabel = formatTodayDate(currentDate, locale, timeZone);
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
    dateLabel,
    greetingKey,
    handleEveningWeightPress,
    handleGoalWeightPress,
    handleMorningWeightPress,
    recordingDateKey,
    timeZone,
  };
}
