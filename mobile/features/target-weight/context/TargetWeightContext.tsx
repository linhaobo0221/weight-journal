import { useMemo } from 'react';

import { useReadyAppData } from '@/features/app-data/context/AppDataContext';

type TargetWeightContextValue = {
  saveTargetWeight: (targetWeight: string) => Promise<void>;
  targetWeight: string;
};

export function useTargetWeight(): TargetWeightContextValue {
  const { saveTargetWeight, settings } = useReadyAppData();

  return useMemo(
    () => ({ saveTargetWeight, targetWeight: settings.targetWeight }),
    [saveTargetWeight, settings.targetWeight],
  );
}
