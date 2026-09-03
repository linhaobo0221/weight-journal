import { useCallback, useState } from 'react';
import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useBackNavigation } from '@/shared/hooks/useBackNavigation';

export function useWeightUnitPage(initialWeightUnit: AppWeightUnit) {
  const { isRunning: isSaving, hasError: saveError, run } = useAsyncOperation();
  const [selectedWeightUnit, setSelectedWeightUnit] = useState(initialWeightUnit);

  const navigateBack = useBackNavigation(routes.settings);

  const handleSavePress = useCallback(async () => {
    await run('saving', () => appDataRepository.saveWeightUnit(selectedWeightUnit), {
      onSuccess: navigateBack,
    });
  }, [navigateBack, run, selectedWeightUnit]);

  return {
    handleBackPress: navigateBack,
    handleSavePress,
    isSaving,
    saveError,
    selectedWeightUnit,
    setSelectedWeightUnit,
  };
}
