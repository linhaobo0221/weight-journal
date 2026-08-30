import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { routes } from '@/shared/constants/routes';

const INITIAL_TARGET_WEIGHT = '58.0';
const MAX_TARGET_WEIGHT_CHARACTERS = 5;

export function useTargetWeightPage() {
  const router = useRouter();
  const [targetWeight, setTargetWeight] = useState(INITIAL_TARGET_WEIGHT);

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.initialSetup);
  }, [router]);

  const handleDigitPress = useCallback((digit: string) => {
    setTargetWeight((currentValue) => {
      const [, decimalPart] = currentValue.split('.');

      if (decimalPart !== undefined && decimalPart.length >= 1) {
        return currentValue;
      }

      if (currentValue.length >= MAX_TARGET_WEIGHT_CHARACTERS) {
        return currentValue;
      }

      if (currentValue === '0') {
        return digit;
      }

      return `${currentValue}${digit}`;
    });
  }, []);

  const handleDecimalPress = useCallback(() => {
    setTargetWeight((currentValue) => {
      if (currentValue.includes('.') || currentValue.length >= MAX_TARGET_WEIGHT_CHARACTERS) {
        return currentValue;
      }

      return currentValue.length === 0 ? '0.' : `${currentValue}.`;
    });
  }, []);

  const handleDeletePress = useCallback(() => {
    setTargetWeight((currentValue) => currentValue.slice(0, -1));
  }, []);

  const handleAchievementDatePress = useCallback(() => {
    // 达成日期页面会在对应 Figma 画面获批后接入。
  }, []);

  return {
    handleAchievementDatePress,
    handleBackPress: navigateBack,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress: navigateBack,
    targetWeight: targetWeight || '0',
  };
}
