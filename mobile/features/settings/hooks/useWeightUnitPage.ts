import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';

export function useWeightUnitPage(initialWeightUnit: AppWeightUnit) {
  const router = useRouter();
  const isSaving = useRef(false);
  const [selectedWeightUnit, setSelectedWeightUnit] = useState(initialWeightUnit);

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.settings);
  }, [router]);

  const handleSavePress = useCallback(async () => {
    if (isSaving.current) {
      return;
    }

    isSaving.current = true;

    try {
      await appDataRepository.saveWeightUnit(selectedWeightUnit);
      navigateBack();
    } catch (error: unknown) {
      isSaving.current = false;
      throw error;
    }
  }, [navigateBack, selectedWeightUnit]);

  return {
    handleBackPress: navigateBack,
    handleSavePress,
    selectedWeightUnit,
    setSelectedWeightUnit,
  };
}
