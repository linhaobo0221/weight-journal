import { type Href, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { WeightEntrySavePayload } from '@/features/weight-entry/types';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';
import type { AppLocale } from '@/shared/constants/translations';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { useSingleDecimalInput } from '@/shared/hooks/useSingleDecimalInput';
import { formatDeviceTime } from '@/shared/utils/formatDeviceTime';
import {
  convertDisplayWeightToKilograms,
  formatWeightValue,
  isValidDisplayWeightInput,
} from '@/shared/utils/weightUnits';

type UseWeightEntryPageOptions = {
  fallbackRoute?: Href;
  initialRecordedAt?: Date;
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => Promise<void> | void;
};

export function useWeightEntryPage(
  locale: AppLocale,
  weightUnit: AppWeightUnit,
  options: UseWeightEntryPageOptions = {},
) {
  const router = useRouter();
  const isMounted = useRef(true);
  const isSavingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const { fallbackRoute = routes.today, initialRecordedAt, initialWeight, onSave } = options;
  const {
    displayValue: weight,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
  } = useSingleDecimalInput(
    initialWeight === undefined ? '' : formatWeightValue(initialWeight, weightUnit),
  );
  const canSave = isValidDisplayWeightInput(weight, weightUnit);
  const timeLabel = formatDeviceTime(initialRecordedAt ?? currentDate, locale, timeZone);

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

    router.replace(fallbackRoute);
  }, [fallbackRoute, router]);

  const handleSavePress = useCallback(async () => {
    if (isSavingRef.current || !isValidDisplayWeightInput(weight, weightUnit)) {
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setSaveError(false);

    try {
      await onSave?.({
        recordedAt: initialRecordedAt ? new Date(initialRecordedAt.getTime()) : new Date(),
        weight: convertDisplayWeightToKilograms(weight, weightUnit),
      });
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
  }, [initialRecordedAt, navigateBack, onSave, weight, weightUnit]);

  return {
    canSave,
    handleBackPress: navigateBack,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    isSaving,
    saveError,
    timeLabel,
    weight,
  };
}
