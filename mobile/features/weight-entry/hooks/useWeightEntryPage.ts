import type { Href } from 'expo-router';
import { useCallback } from 'react';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { routes } from '@/shared/constants/routes';
import type { AppLocale } from '@/shared/constants/translations';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useBackNavigation } from '@/shared/hooks/useBackNavigation';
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
  const { isRunning: isSaving, hasError: saveError, run } = useAsyncOperation();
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

  const navigateBack = useBackNavigation(fallbackRoute);

  const handleSavePress = useCallback(async () => {
    if (!isValidDisplayWeightInput(weight, weightUnit)) return;
    await run(
      'saving',
      () =>
        onSave?.({
          recordedAt: initialRecordedAt ? new Date(initialRecordedAt.getTime()) : new Date(),
          weight: convertDisplayWeightToKilograms(weight, weightUnit),
        }),
      { onSuccess: navigateBack },
    );
  }, [initialRecordedAt, navigateBack, onSave, run, weight, weightUnit]);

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
