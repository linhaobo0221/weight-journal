import { useCallback } from 'react';
import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useBackNavigation } from '@/shared/hooks/useBackNavigation';
import { useSingleDecimalInput } from '@/shared/hooks/useSingleDecimalInput';
import {
  convertDisplayWeightToKilograms,
  formatWeightValue,
  isValidDisplayWeightInput,
} from '@/shared/utils/weightUnits';

export function useTargetWeightPage(initialTargetWeight: string | null, weightUnit: AppWeightUnit) {
  const { isRunning: isSaving, hasError: saveError, run } = useAsyncOperation();
  const {
    displayValue: targetWeight,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
  } = useSingleDecimalInput(
    initialTargetWeight === null ? '' : formatWeightValue(initialTargetWeight, weightUnit),
  );
  const canSave = isValidDisplayWeightInput(targetWeight, weightUnit);

  const navigateBack = useBackNavigation(routes.initialSetup);

  const handleSavePress = useCallback(async () => {
    if (!isValidDisplayWeightInput(targetWeight, weightUnit)) return;
    await run(
      'saving',
      () =>
        appDataRepository.saveTargetWeight(
          convertDisplayWeightToKilograms(targetWeight, weightUnit),
        ),
      { onSuccess: navigateBack },
    );
  }, [navigateBack, run, targetWeight, weightUnit]);

  return {
    canSave,
    handleBackPress: navigateBack,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    isSaving,
    saveError,
    targetWeight,
  };
}
