import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

type TargetWeightContextValue = {
  saveTargetWeight: (targetWeight: string) => void;
  targetWeight: string;
};

const INITIAL_TARGET_WEIGHT = '58.0';
const TargetWeightContext = createContext<TargetWeightContextValue | null>(null);

/** Owns the approved in-memory target shared by A01, A04, A06, and A08. */
export function TargetWeightProvider({ children }: PropsWithChildren) {
  const [targetWeight, setTargetWeight] = useState(INITIAL_TARGET_WEIGHT);

  const saveTargetWeight = useCallback((nextTargetWeight: string) => {
    setTargetWeight(nextTargetWeight);
  }, []);

  const value = useMemo(
    () => ({ saveTargetWeight, targetWeight }),
    [saveTargetWeight, targetWeight],
  );

  return <TargetWeightContext.Provider value={value}>{children}</TargetWeightContext.Provider>;
}

export function useTargetWeight(): TargetWeightContextValue {
  const value = useContext(TargetWeightContext);

  if (!value) {
    throw new Error('useTargetWeight must be used within TargetWeightProvider');
  }

  return value;
}
