import { useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';
import { useSingleDecimalInput } from '@/shared/hooks/useSingleDecimalInput';
import { convertDisplayWeightToKilograms, formatWeightValue } from '@/shared/utils/weightUnits';

export function useTargetWeightPage(initialTargetWeight: string, weightUnit: AppWeightUnit) {
  const router = useRouter();
  const isSaving = useRef(false);
  const {
    displayValue: targetWeight,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
  } = useSingleDecimalInput(formatWeightValue(initialTargetWeight, weightUnit));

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
    if (isSaving.current) {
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
    handleAchievementDatePress,
    handleBackPress: navigateBack,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    targetWeight,
  };
}
