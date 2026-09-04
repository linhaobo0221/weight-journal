import { useMemo } from 'react';

import type { HistoryDayRecord } from '@/features/history/types';
import {
  type CalendarMonth,
  createHistoryDateKey,
  getDaysInCalendarMonth,
  parseHistoryDateKey,
} from '@/features/history/utils/historyDates';
import { useAppDateRangeRecordsQuery } from '@/shared/hooks/app-data/useAppDateRangeRecordsQuery';

type HistoryMonthRecordsResult = {
  error: Error | null;
  hasLoadedSnapshot: boolean;
  records: readonly HistoryDayRecord[];
  reload: () => void;
  visibleMonth: CalendarMonth;
};

/** Keeps the displayed month paired with its complete snapshot while the requested month loads. */
export function useHistoryMonthRecords(month: CalendarMonth): HistoryMonthRecordsResult {
  const startDateKey = createHistoryDateKey({ day: 1, ...month });
  const endDateKey = createHistoryDateKey({
    day: getDaysInCalendarMonth(month),
    ...month,
  });
  const query = useAppDateRangeRecordsQuery(startDateKey, endDateKey);
  const snapshotStartDateKey = query.data?.startDateKey;
  const snapshotMonth = useMemo(() => {
    const parts = snapshotStartDateKey ? parseHistoryDateKey(snapshotStartDateKey) : null;
    return parts ? { month: parts.month, year: parts.year } : null;
  }, [snapshotStartDateKey]);
  const records = useMemo(() => query.data?.records ?? [], [query.data?.records]);

  return {
    error: query.error,
    hasLoadedSnapshot: query.data !== null,
    records,
    reload: query.reload,
    visibleMonth: snapshotMonth ?? month,
  };
}
