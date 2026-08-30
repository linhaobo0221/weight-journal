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
  morningRecord: TodayWeightRecord | null;
  saveMorningRecord: (record: TodayWeightRecord) => void;
};

const TodayRecordContext = createContext<TodayRecordContextValue | null>(null);

/** Owns the approved in-memory state shared by the A02/A03/A04 route flow. */
export function TodayRecordProvider({ children }: PropsWithChildren) {
  const [morningRecord, setMorningRecord] = useState<TodayWeightRecord | null>(null);

  const saveMorningRecord = useCallback((record: TodayWeightRecord) => {
    setMorningRecord({
      recordedAt: new Date(record.recordedAt.getTime()),
      weight: record.weight,
    });
  }, []);

  const value = useMemo(
    () => ({ morningRecord, saveMorningRecord }),
    [morningRecord, saveMorningRecord],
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
