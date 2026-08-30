import { useCalendars } from 'expo-localization';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const CLOCK_REFRESH_INTERVAL_MS = 60_000;

type CurrentDeviceTime = {
  currentDate: Date;
  timeZone: string | null;
};

/** Keeps time-based UI aligned with the device calendar and its configured time zone. */
export function useCurrentDeviceTime(): CurrentDeviceTime {
  const [primaryCalendar] = useCalendars();
  const [currentDate, setCurrentDate] = useState(() => new Date());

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

  return {
    currentDate,
    timeZone: primaryCalendar?.timeZone ?? null,
  };
}
