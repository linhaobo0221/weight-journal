import { useCalendars } from 'expo-localization';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { getMillisecondsUntilNextMinute } from '@/infra/app-data/recordingDay';

type CurrentDeviceTime = {
  currentDate: Date;
  timeZone: string | null;
};

/** Keeps time-based UI aligned with the device calendar and its configured time zone. */
export function useCurrentDeviceTime(): CurrentDeviceTime {
  const [primaryCalendar] = useCalendars();
  const [currentDate, setCurrentDate] = useState(() => new Date());

  useEffect(() => {
    let minuteTimer: ReturnType<typeof setTimeout> | null = null;

    const refreshAndSchedule = () => {
      if (minuteTimer) {
        clearTimeout(minuteTimer);
      }

      const nextDate = new Date();
      setCurrentDate(nextDate);
      minuteTimer = setTimeout(refreshAndSchedule, getMillisecondsUntilNextMinute(nextDate));
    };

    refreshAndSchedule();

    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshAndSchedule();
      }
    });

    return () => {
      if (minuteTimer) {
        clearTimeout(minuteTimer);
      }
      appStateSubscription.remove();
    };
  }, []);

  return {
    currentDate,
    timeZone: primaryCalendar?.timeZone ?? null,
  };
}
