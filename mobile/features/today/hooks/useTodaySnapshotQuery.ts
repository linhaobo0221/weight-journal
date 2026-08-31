import { useCallback } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppDataChange, AppTodaySnapshot } from '@/infra/app-data/appDataTypes';
import {
  type RepositoryQueryResult,
  useRepositoryQuery,
} from '@/shared/hooks/app-data/useRepositoryQuery';

/** Reads the day, adjacent comparison and goal-progress facts as one coherent page snapshot. */
export function useTodaySnapshotQuery(dateKey: string): RepositoryQueryResult<AppTodaySnapshot> {
  const load = useCallback(() => appDataRepository.loadTodaySnapshot(dateKey), [dateKey]);
  const shouldReload = useCallback(
    (change: AppDataChange) =>
      change.type === 'all' || change.type === 'settings' || change.type === 'weight-record',
    [],
  );

  return useRepositoryQuery({ load, shouldReload });
}
