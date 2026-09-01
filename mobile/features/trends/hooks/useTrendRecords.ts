import { useMemo } from 'react';

import { useAppDateRangeRecordsQuery } from '@/shared/hooks/app-data/useAppDateRangeRecordsQuery';

import { createTrendDateContext } from '../utils/createTrendDateContext';

export function useTrendRecords(currentDateKey: string) {
  const dateContext = useMemo(() => createTrendDateContext(currentDateKey), [currentDateKey]);
  const query = useAppDateRangeRecordsQuery(
    dateContext.queryRange.startDateKey,
    dateContext.queryRange.endDateKey,
  );
  const snapshot = query.data;
  const hasCurrentSnapshot =
    snapshot?.startDateKey === dateContext.queryRange.startDateKey &&
    snapshot.endDateKey === dateContext.queryRange.endDateKey;

  return {
    data:
      hasCurrentSnapshot && snapshot
        ? {
            dateContext,
            records: snapshot.records,
          }
        : null,
    error: query.error,
    reload: query.reload,
  };
}
