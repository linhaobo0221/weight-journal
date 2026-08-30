import { useCalendars } from 'expo-localization';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { AppLocale } from '@/shared/constants/translations';

import { formatTodayDate } from '../utils/formatTodayDate';
import { getTodayGreetingKey } from '../utils/getTodayGreetingKey';

const CLOCK_REFRESH_INTERVAL_MS = 60_000;

export function useTodayPage(locale: AppLocale) {
  const [primaryCalendar] = useCalendars();
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const timeZone = primaryCalendar.timeZone;
  const dateLabel = formatTodayDate(currentDate, locale, timeZone);
  const greetingKey = getTodayGreetingKey(currentDate, timeZone);

  useEffect(() => {
    const refreshCurrentDate = () => setCurrentDate(new Date());
    const intervalId = setInterval(refreshCurrentDate, CLOCK_REFRESH_INTERVAL_MS);
    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshCurrentDate();
      }
    });

    return () => {
      clearInterval(intervalId);
      appStateSubscription.remove();
    };
  }, []);

  const handleWeightPress = useCallback(() => {
    // 体重录入流程会在对应 Figma 画面实现时接入。
  }, []);

  return {
    dateLabel,
    greetingKey,
    handleWeightPress,
  };
}
