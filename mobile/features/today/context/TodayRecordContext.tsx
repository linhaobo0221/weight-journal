import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

export type TodayWeightRecord = {
  recordedAt: Date;
  weight: string;
};

type TodayRecordContextValue = {
  eveningRecord: TodayWeightRecord | null;
  morningRecord: TodayWeightRecord | null;
  saveEveningRecord: (record: TodayWeightRecord) => void;
  saveMorningRecord: (record: TodayWeightRecord) => void;
};

const TodayRecordContext = createContext<TodayRecordContextValue | null>(null);

function copyRecord(record: TodayWeightRecord): TodayWeightRecord {
  return {
    recordedAt: new Date(record.recordedAt.getTime()),
    weight: record.weight,
  };
}

/** Owns the approved in-memory state shared by the A02–A06 route flow. */
export function TodayRecordProvider({ children }: PropsWithChildren) {
  const [eveningRecord, setEveningRecord] = useState<TodayWeightRecord | null>(null);
  const [morningRecord, setMorningRecord] = useState<TodayWeightRecord | null>(null);

  const saveMorningRecord = useCallback((record: TodayWeightRecord) => {
    setMorningRecord(copyRecord(record));
  }, []);

  const saveEveningRecord = useCallback((record: TodayWeightRecord) => {
    setEveningRecord(copyRecord(record));
  }, []);

  const value = useMemo(
    () => ({ eveningRecord, morningRecord, saveEveningRecord, saveMorningRecord }),
    [eveningRecord, morningRecord, saveEveningRecord, saveMorningRecord],
  );

  return <TodayRecordContext.Provider value={value}>{children}</TodayRecordContext.Provider>;
}

export function useTodayRecord(): TodayRecordContextValue {
  const value = useContext(TodayRecordContext);

  if (!value) {
    throw new Error('useTodayRecord must be used within TodayRecordProvider');
  }

  return value;
}
