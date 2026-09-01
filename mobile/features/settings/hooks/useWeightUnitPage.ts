import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';

export function useWeightUnitPage(initialWeightUnit: AppWeightUnit) {
  const router = useRouter();
  const isMounted = useRef(true);
  const isSavingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [selectedWeightUnit, setSelectedWeightUnit] = useState(initialWeightUnit);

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

    router.replace(routes.settings);
  }, [router]);

  const handleSavePress = useCallback(async () => {
    if (isSavingRef.current) {
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setSaveError(false);

    try {
      await appDataRepository.saveWeightUnit(selectedWeightUnit);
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
  }, [navigateBack, selectedWeightUnit]);

  return {
    handleBackPress: navigateBack,
    handleSavePress,
    isSaving,
    saveError,
    selectedWeightUnit,
    setSelectedWeightUnit,
  };
}
