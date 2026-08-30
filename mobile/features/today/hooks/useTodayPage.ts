import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { useTargetWeight } from '@/features/target-weight/context/TargetWeightContext';
import { routes } from '@/shared/constants/routes';
import type { AppLocale } from '@/shared/constants/translations';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';

import { formatTodayDate } from '../utils/formatTodayDate';
import { getTodayGreetingKey } from '../utils/getTodayGreetingKey';

export function useTodayPage(locale: AppLocale) {
  const router = useRouter();
  const { targetWeight } = useTargetWeight();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const dateLabel = formatTodayDate(currentDate, locale, timeZone);
  const greetingKey = getTodayGreetingKey(currentDate, timeZone);

  const handleMorningWeightPress = useCallback(() => {
    router.push(routes.morningWeight);
  }, [router]);

  const handleEveningWeightPress = useCallback(() => {
    router.push(routes.eveningWeight);
  }, [router]);

  const handleGoalWeightPress = useCallback(() => {
    router.push(routes.targetWeight);
  }, [router]);

  const handleTomorrowRecommendationPress = useCallback(() => {
    router.push(routes.tomorrowRecommendation);
  }, [router]);

  return {
    currentDate,
    dateLabel,
    greetingKey,
    handleEveningWeightPress,
    handleGoalWeightPress,
    handleMorningWeightPress,
    handleTomorrowRecommendationPress,
    targetWeight,
    timeZone,
  };
}
