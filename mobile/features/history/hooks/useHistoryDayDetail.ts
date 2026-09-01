import type { HistoryDayRecord, HistoryWeightRecord } from '@/features/history/types';
import { getPreviousHistoryDateKey } from '@/features/history/utils/historyDates';
import { useAppDateRangeRecordsQuery } from '@/shared/hooks/app-data/useAppDateRangeRecordsQuery';

type HistoryDayDetailResult = {
  error: Error | null;
  isLoading: boolean;
  previousEveningRecord: HistoryWeightRecord | null;
  record: HistoryDayRecord | null;
  reload: () => void;
};

/** Owns the A15 query for the selected day plus the one prior evening needed for comparison. */
export function useHistoryDayDetail(dateKey: string): HistoryDayDetailResult {
  const previousDateKey = getPreviousHistoryDateKey(dateKey) ?? dateKey;
  const query = useAppDateRangeRecordsQuery(previousDateKey, dateKey);
  const isCurrentSnapshot =
    query.data?.startDateKey === previousDateKey && query.data.endDateKey === dateKey;
  const records = isCurrentSnapshot ? (query.data?.records ?? []) : [];
  const record = records.find((item) => item.dateKey === dateKey) ?? null;
  const previousEveningRecord =
    records.find((item) => item.dateKey === previousDateKey)?.eveningRecord ?? null;

  return {
    error: query.error,
    isLoading: query.isLoading,
    previousEveningRecord,
    record,
    reload: query.reload,
  };
}
