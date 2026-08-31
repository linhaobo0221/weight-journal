import { useCallback } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppDataChange, AppDayRecords } from '@/infra/app-data/appDataTypes';

import { type RepositoryQueryResult, useRepositoryQuery } from './useRepositoryQuery';

export type AppDateRangeRecordsSnapshot = {
  endDateKey: string;
  records: readonly AppDayRecords[];
  startDateKey: string;
};

/** Reads one bounded date range and tags the result so stale months are never rendered as current. */
export function useAppDateRangeRecordsQuery(
  startDateKey: string,
  endDateKey: string,
): RepositoryQueryResult<AppDateRangeRecordsSnapshot> {
  const load = useCallback(async () => {
    const records = await appDataRepository.loadDateRangeRecords({ endDateKey, startDateKey });
    return { endDateKey, records, startDateKey };
  }, [endDateKey, startDateKey]);
  const shouldReload = useCallback(
    (change: AppDataChange) =>
      change.type === 'all' ||
      (change.type === 'weight-record' &&
        change.dateKey >= startDateKey &&
        change.dateKey <= endDateKey),
    [endDateKey, startDateKey],
  );

  return useRepositoryQuery({ load, shouldReload });
}
