import { useCallback } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppDataChange, AppDayRecords } from '@/infra/app-data/appDataTypes';

import { type RepositoryQueryResult, useRepositoryQuery } from './useRepositoryQuery';

/** Reads exactly one logical recording day for the calling screen. */
export function useAppDayRecordsQuery(dateKey: string): RepositoryQueryResult<AppDayRecords> {
  const load = useCallback(() => appDataRepository.loadDayRecords(dateKey), [dateKey]);
  const shouldReload = useCallback(
    (change: AppDataChange) =>
      change.type === 'all' || (change.type === 'weight-record' && change.dateKey === dateKey),
    [dateKey],
  );

  return useRepositoryQuery({ load, shouldReload });
}
