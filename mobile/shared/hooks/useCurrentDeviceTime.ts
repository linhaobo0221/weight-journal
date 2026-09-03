import { useMemo, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { MinuteClock } from '@/shared/utils/minuteClock';

import { useDeviceTimeZone } from './useDeviceTimeZone';

type CurrentDeviceTime = {
  currentDate: Date;
  timeZone: string | null;
};

const deviceClock = new MinuteClock((refresh) => {
  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') refresh();
  });
  return () => subscription.remove();
});

/** All active screens share minute ticks; entry timestamps are still captured at explicit save. */
export function useCurrentDeviceTime(): CurrentDeviceTime {
  const timeZone = useDeviceTimeZone();
  const timestamp = useSyncExternalStore(
    deviceClock.subscribe,
    deviceClock.getSnapshot,
    deviceClock.getSnapshot,
  );
  const currentDate = useMemo(() => new Date(timestamp), [timestamp]);
  return { currentDate, timeZone };
}
