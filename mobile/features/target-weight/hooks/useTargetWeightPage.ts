import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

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
  const isMounted = useRef(true);
  const isSavingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const {
    displayValue: targetWeight,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
  } = useSingleDecimalInput(
    initialTargetWeight === null ? '' : formatWeightValue(initialTargetWeight, weightUnit),
  );
  const canSave = isValidDisplayWeightInput(targetWeight, weightUnit);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.initialSetup);
  }, [router]);

  const handleSavePress = useCallback(async () => {
    if (isSavingRef.current || !isValidDisplayWeightInput(targetWeight, weightUnit)) {
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setSaveError(false);

    try {
      await appDataRepository.saveTargetWeight(
        convertDisplayWeightToKilograms(targetWeight, weightUnit),
      );
      if (isMounted.current) {
        navigateBack();
      }
    } catch {
      if (isMounted.current) {
        setSaveError(true);
      }
    } finally {
      isSavingRef.current = false;
      if (isMounted.current) {
        setIsSaving(false);
      }
    }
  }, [navigateBack, targetWeight, weightUnit]);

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
