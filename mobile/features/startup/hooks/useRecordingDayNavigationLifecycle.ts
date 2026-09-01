import { useNavigationContainerRef, useRootNavigationState } from 'expo-router';
import { useEffect, useRef } from 'react';

import { getRecordingDateKey } from '@/infra/app-data/recordingDay';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';

import {
  advanceRecordingDayNavigationLifecycle,
  anchorAppTabsToToday,
  createRecordingDayNavigationLifecycleState,
  isNavigationStateSnapshot,
  resetAppNavigationToToday,
} from '../utils/recordingDayNavigation';

/** Makes the current recording day the single navigation base across app lifecycle changes. */
export function useRecordingDayNavigationLifecycle(enabled: boolean): void {
  const navigationRef = useNavigationContainerRef();
  const rootNavigationState = useRootNavigationState();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const currentRecordingDateKey = getRecordingDateKey(currentDate, timeZone);
  const lifecycleStateRef = useRef(
    createRecordingDayNavigationLifecycleState(currentRecordingDateKey),
  );

  useEffect(() => {
    if (!enabled || !navigationRef.isReady() || !isNavigationStateSnapshot(rootNavigationState)) {
      return;
    }

    const decision = advanceRecordingDayNavigationLifecycle({
      currentRecordingDateKey,
      lifecycleState: lifecycleStateRef.current,
      navigationState: rootNavigationState,
    });
    lifecycleStateRef.current = decision.state;

    if (decision.action === 'none') {
      return;
    }

    const currentRootState = navigationRef.getRootState();

    if (!isNavigationStateSnapshot(currentRootState)) {
      return;
    }

    const nextRootState =
      decision.action === 'reset-app-to-today'
        ? resetAppNavigationToToday(currentRootState)
        : anchorAppTabsToToday(currentRootState);

    if (nextRootState !== currentRootState) {
      navigationRef.resetRoot(nextRootState as typeof currentRootState);
    }
  }, [currentRecordingDateKey, enabled, navigationRef, rootNavigationState]);
}
