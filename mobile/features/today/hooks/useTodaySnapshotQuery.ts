import { useCallback } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppDataChange, AppTodaySnapshot } from '@/infra/app-data/appDataTypes';
import { getPreviousRecordingDateKey } from '@/infra/app-data/recordingDay';
import {
  type RepositoryQueryResult,
  useRepositoryQuery,
} from '@/shared/hooks/app-data/useRepositoryQuery';

/** Reads settings and both periods for one logical day as one coherent page snapshot. */
export function useTodaySnapshotQuery(dateKey: string): RepositoryQueryResult<AppTodaySnapshot> {
  const previousDateKey = getPreviousRecordingDateKey(dateKey);
  const load = useCallback(() => appDataRepository.loadTodaySnapshot(dateKey), [dateKey]);
  const shouldReload = useCallback(
    (change: AppDataChange) =>
      change.type === 'settings' ||
      (change.type === 'weight-record' &&
        (change.dateKey === dateKey || change.dateKey === previousDateKey)),
    [dateKey, previousDateKey],
  );

  return useRepositoryQuery({ load, shouldReload });
}
