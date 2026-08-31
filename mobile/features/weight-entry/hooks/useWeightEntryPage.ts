import { type Href, useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';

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
  const isSaving = useRef(false);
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

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(fallbackRoute);
  }, [fallbackRoute, router]);

  const handleSavePress = useCallback(async () => {
    if (isSaving.current || !isValidDisplayWeightInput(weight, weightUnit)) {
      return;
    }

    isSaving.current = true;

    try {
      await onSave?.({
        recordedAt: initialRecordedAt ? new Date(initialRecordedAt.getTime()) : new Date(),
        weight: convertDisplayWeightToKilograms(weight, weightUnit),
      });
      navigateBack();
    } catch (error: unknown) {
      isSaving.current = false;
      throw error;
    }
  }, [initialRecordedAt, navigateBack, onSave, weight, weightUnit]);

  return {
    canSave,
    handleBackPress: navigateBack,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    timeLabel,
    weight,
  };
}
