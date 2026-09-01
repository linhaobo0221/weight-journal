import { useMemo } from 'react';

import type { HistoryDayRecord } from '@/features/history/types';
import {
  type CalendarMonth,
  createHistoryDateKey,
  getDaysInCalendarMonth,
} from '@/features/history/utils/historyDates';
import { useAppDateRangeRecordsQuery } from '@/shared/hooks/app-data/useAppDateRangeRecordsQuery';

type HistoryMonthRecordsResult = {
  error: Error | null;
  hasLoadedSnapshot: boolean;
  records: readonly HistoryDayRecord[];
  reload: () => void;
};

/** Owns the A12 query for exactly the month currently visible on that screen. */
export function useHistoryMonthRecords(month: CalendarMonth): HistoryMonthRecordsResult {
  const startDateKey = createHistoryDateKey({ day: 1, ...month });
  const endDateKey = createHistoryDateKey({
    day: getDaysInCalendarMonth(month),
    ...month,
  });
  const query = useAppDateRangeRecordsQuery(startDateKey, endDateKey);
  const hasCurrentSnapshot =
    query.data?.startDateKey === startDateKey && query.data.endDateKey === endDateKey;
  const records = useMemo(
    () => (hasCurrentSnapshot ? (query.data?.records ?? []) : []),
    [hasCurrentSnapshot, query.data?.records],
  );

  return {
    error: query.error,
    hasLoadedSnapshot: hasCurrentSnapshot,
    records,
    reload: query.reload,
  };
}
