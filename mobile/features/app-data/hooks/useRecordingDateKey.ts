import { useCalendars } from 'expo-localization';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  getMillisecondsUntilNextMinute,
  getRecordingDateKey,
} from '@/features/app-data/utils/recordingDay';

type RecordingDate = {
  dateKey: string;
  timeZone: string | null;
};

/** Keeps the logical recording day aligned with the device calendar and configured cutoff. */
export function useRecordingDateKey(): RecordingDate {
  const [primaryCalendar] = useCalendars();
  const timeZone = primaryCalendar?.timeZone ?? null;
  const [dateKey, setDateKey] = useState(() => getRecordingDateKey(new Date(), timeZone));

  useEffect(() => {
    let minuteTimer: ReturnType<typeof setTimeout> | null = null;

    const refreshDateKey = () => {
      const nextDateKey = getRecordingDateKey(new Date(), timeZone);
      setDateKey((currentDateKey) =>
        currentDateKey === nextDateKey ? currentDateKey : nextDateKey,
      );
    };

    const scheduleNextMinute = () => {
      minuteTimer = setTimeout(() => {
        refreshDateKey();
        scheduleNextMinute();
      }, getMillisecondsUntilNextMinute(new Date()));
    };

    refreshDateKey();
    scheduleNextMinute();

    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshDateKey();
      }
    });

    return () => {
      if (minuteTimer) {
        clearTimeout(minuteTimer);
      }
      appStateSubscription.remove();
    };
  }, [timeZone]);

  return { dateKey, timeZone };
}
