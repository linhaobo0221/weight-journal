import { useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';
import { useSingleDecimalInput } from '@/shared/hooks/useSingleDecimalInput';
import { convertDisplayWeightToKilograms, formatWeightValue } from '@/shared/utils/weightUnits';

function isValidTargetWeightInput(value: string): boolean {
  const numericValue = Number(value);
  return value.length > 0 && Number.isFinite(numericValue) && numericValue > 0;
}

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
  const canSave = isValidTargetWeightInput(targetWeight);

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.initialSetup);
  }, [router]);

  const handleAchievementDatePress = useCallback(() => {
    // 达成日期页面会在对应 Figma 画面获批后接入。
  }, []);

  const handleSavePress = useCallback(async () => {
    if (isSaving.current || !isValidTargetWeightInput(targetWeight)) {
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
    handleAchievementDatePress,
    handleBackPress: navigateBack,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    targetWeight,
  };
}
