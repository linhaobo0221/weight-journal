import { useCallback } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppDataChange, AppGoalProgressSnapshot } from '@/infra/app-data/appDataTypes';
import {
  type RepositoryQueryResult,
  useRepositoryQuery,
} from '@/shared/hooks/app-data/useRepositoryQuery';

const shouldReloadSettingsSnapshot = (change: AppDataChange) =>
  change.type === 'all' || change.type === 'settings' || change.type === 'weight-record';

/** Reads settings and the two weight facts required by the A11 goal-progress card. */
export function useSettingsSnapshotQuery(): RepositoryQueryResult<AppGoalProgressSnapshot> {
  const load = useCallback(() => appDataRepository.loadGoalProgressSnapshot(), []);

  return useRepositoryQuery({ load, shouldReload: shouldReloadSettingsSnapshot });
}
