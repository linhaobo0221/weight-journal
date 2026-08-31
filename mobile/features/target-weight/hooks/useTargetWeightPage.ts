import { useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';
import { useSingleDecimalInput } from '@/shared/hooks/useSingleDecimalInput';
import {
  convertDisplayWeightToKilograms,
  formatWeightValue,
  isValidDisplayWeightInput,
} from '@/shared/utils/weightUnits';

export function useTargetWeightPage(initialTargetWeight: string | null, weightUnit: AppWeightUnit) {
  const router = useRouter();
  const isSaving = useRef(false);
  const {
    displayValue: targetWeight,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
  } = useSingleDecimalInput(
    initialTargetWeight === null ? '' : formatWeightValue(initialTargetWeight, weightUnit),
  );
  const canSave = isValidDisplayWeightInput(targetWeight, weightUnit);

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.initialSetup);
  }, [router]);

  const handleSavePress = useCallback(async () => {
    if (isSaving.current || !isValidDisplayWeightInput(targetWeight, weightUnit)) {
      return;
    }

    isSaving.current = true;

    try {
      await appDataRepository.saveTargetWeight(
        convertDisplayWeightToKilograms(targetWeight, weightUnit),
      );
      navigateBack();
    } catch (error: unknown) {
      isSaving.current = false;
      throw error;
    }
  }, [navigateBack, targetWeight, weightUnit]);

  return {
    canSave,
    handleBackPress: navigateBack,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    targetWeight,
  };
}
