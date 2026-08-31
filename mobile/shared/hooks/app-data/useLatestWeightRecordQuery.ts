import { useCallback } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppDataChange, AppWeightRecord } from '@/infra/app-data/appDataTypes';

import { type RepositoryQueryResult, useRepositoryQuery } from './useRepositoryQuery';

const shouldReloadLatestWeight = (change: AppDataChange) =>
  change.type === 'all' || change.type === 'weight-record';

/** Reads the latest logical morning/evening weight fact for the calling screen. */
export function useLatestWeightRecordQuery(): RepositoryQueryResult<AppWeightRecord | null> {
  const load = useCallback(() => appDataRepository.loadLatestWeightRecord(), []);

  return useRepositoryQuery({ load, shouldReload: shouldReloadLatestWeight });
}
