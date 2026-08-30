import { useCallback, useMemo } from 'react';

import { useReadyAppData } from '@/features/app-data/context/AppDataContext';

export type TodayWeightRecord = {
  recordedAt: Date;
  weight: string;
};

type TodayRecordContextValue = {
  eveningRecord: TodayWeightRecord | null;
  morningRecord: TodayWeightRecord | null;
  recordingDateKey: string;
  saveEveningRecord: (record: TodayWeightRecord, recordingDateKey?: string) => Promise<void>;
  saveMorningRecord: (record: TodayWeightRecord, recordingDateKey?: string) => Promise<void>;
};

export function useTodayRecord(): TodayRecordContextValue {
  const { dayRecords, saveWeightRecord } = useReadyAppData();
  const saveMorningRecord = useCallback(
    async (record: TodayWeightRecord, recordingDateKey = dayRecords.dateKey) => {
      await saveWeightRecord({ dateKey: recordingDateKey, period: 'morning', record });
    },
    [dayRecords.dateKey, saveWeightRecord],
  );
  const saveEveningRecord = useCallback(
    async (record: TodayWeightRecord, recordingDateKey = dayRecords.dateKey) => {
      await saveWeightRecord({ dateKey: recordingDateKey, period: 'evening', record });
    },
    [dayRecords.dateKey, saveWeightRecord],
  );

  return useMemo(
    () => ({
      eveningRecord: dayRecords.eveningRecord,
      morningRecord: dayRecords.morningRecord,
      recordingDateKey: dayRecords.dateKey,
      saveEveningRecord,
      saveMorningRecord,
    }),
    [dayRecords, saveEveningRecord, saveMorningRecord],
  );
}
