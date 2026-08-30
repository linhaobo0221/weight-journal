import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { createHistoryDateKey, getHistoryDateParts } from '@/features/history/utils/historyDates';
import type { WeightEntryPeriod, WeightEntrySavePayload } from '@/features/weight-entry/types';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';

export type HistoryWeightRecord = WeightEntrySavePayload;

export type HistoryDayRecord = {
  dateKey: string;
  eveningRecord: HistoryWeightRecord | null;
  morningRecord: HistoryWeightRecord | null;
  note: string;
};

type HistoryRecordContextValue = {
  records: readonly HistoryDayRecord[];
  selectDate: (dateKey: string) => void;
  selectedDateKey: string | null;
  selectedRecord: HistoryDayRecord | null;
  updateSelectedWeight: (period: WeightEntryPeriod, record: HistoryWeightRecord) => void;
};

const WEIGHT_SAMPLES = [
  { evening: '62.4', morning: '61.8' },
  { evening: '62.3', morning: '61.7' },
  { evening: '62.3', morning: '62.0' },
  { evening: '62.4', morning: '61.9' },
  { evening: '62.2', morning: '61.8' },
  { evening: '62.5', morning: '61.9' },
  { evening: '62.3', morning: '62.0' },
  { evening: null, morning: '62.1' },
] as const;

const HistoryRecordContext = createContext<HistoryRecordContextValue | null>(null);

function createRecordedAt(
  year: number,
  month: number,
  day: number,
  period: WeightEntryPeriod,
): Date {
  return period === 'morning'
    ? new Date(year, month - 1, day, 7, 18)
    : new Date(year, month - 1, day, 21, 36);
}

function createPrototypeRecords(currentDate: Date, timeZone?: string | null): HistoryDayRecord[] {
  const { day: latestDay, month, year } = getHistoryDateParts(currentDate, timeZone);
  const recordCount = Math.min(WEIGHT_SAMPLES.length, latestDay);

  return Array.from({ length: recordCount }, (_, index) => {
    const day = latestDay - index;
    const sample = WEIGHT_SAMPLES[index];

    return {
      dateKey: createHistoryDateKey({ day, month, year }),
      eveningRecord: sample.evening
        ? {
            recordedAt: createRecordedAt(year, month, day, 'evening'),
            weight: sample.evening,
          }
        : null,
      morningRecord: {
        recordedAt: createRecordedAt(year, month, day, 'morning'),
        weight: sample.morning,
      },
      note: '',
    };
  });
}

function copyWeightRecord(record: HistoryWeightRecord): HistoryWeightRecord {
  return {
    recordedAt: new Date(record.recordedAt.getTime()),
    weight: record.weight,
  };
}

/** Owns the bounded, in-memory A12–A15 prototype history flow. */
export function HistoryRecordProvider({ children }: PropsWithChildren) {
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const [records, setRecords] = useState<HistoryDayRecord[]>(() =>
    createPrototypeRecords(currentDate, timeZone),
  );
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(
    () => records[1]?.dateKey ?? records[0]?.dateKey ?? null,
  );

  const selectDate = useCallback((dateKey: string) => {
    setSelectedDateKey(dateKey);
  }, []);

  const updateSelectedWeight = useCallback(
    (period: WeightEntryPeriod, nextRecord: HistoryWeightRecord) => {
      if (!selectedDateKey) {
        return;
      }

      const recordKey = period === 'morning' ? 'morningRecord' : 'eveningRecord';

      setRecords((currentRecords) =>
        currentRecords.map((record) =>
          record.dateKey === selectedDateKey
            ? { ...record, [recordKey]: copyWeightRecord(nextRecord) }
            : record,
        ),
      );
    },
    [selectedDateKey],
  );

  const selectedRecord = useMemo(
    () => records.find((record) => record.dateKey === selectedDateKey) ?? null,
    [records, selectedDateKey],
  );
  const value = useMemo(
    () => ({ records, selectDate, selectedDateKey, selectedRecord, updateSelectedWeight }),
    [records, selectDate, selectedDateKey, selectedRecord, updateSelectedWeight],
  );

  return <HistoryRecordContext.Provider value={value}>{children}</HistoryRecordContext.Provider>;
}

export function useHistoryRecord(): HistoryRecordContextValue {
  const value = useContext(HistoryRecordContext);

  if (!value) {
    throw new Error('useHistoryRecord must be used within HistoryRecordProvider');
  }

  return value;
}
