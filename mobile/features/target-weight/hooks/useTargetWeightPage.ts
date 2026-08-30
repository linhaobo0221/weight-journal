import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { useTargetWeight } from '@/features/target-weight/context/TargetWeightContext';
import { routes } from '@/shared/constants/routes';
import { useSingleDecimalInput } from '@/shared/hooks/useSingleDecimalInput';

export function useTargetWeightPage() {
  const router = useRouter();
  const { saveTargetWeight, targetWeight: savedTargetWeight } = useTargetWeight();
  const {
    displayValue: targetWeight,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
  } = useSingleDecimalInput(savedTargetWeight);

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

  const handleSavePress = useCallback(() => {
    saveTargetWeight(targetWeight);
    navigateBack();
  }, [navigateBack, saveTargetWeight, targetWeight]);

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
