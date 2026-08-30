import { type Href, useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';

import type { WeightEntryPeriod, WeightEntrySavePayload } from '@/features/weight-entry/types';
import { routes } from '@/shared/constants/routes';
import type { AppLocale } from '@/shared/constants/translations';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { useSingleDecimalInput } from '@/shared/hooks/useSingleDecimalInput';
import { formatDeviceTime } from '@/shared/utils/formatDeviceTime';

const INITIAL_WEIGHT_BY_PERIOD = {
  evening: '62.4',
  morning: '61.8',
} as const;

type UseWeightEntryPageOptions = {
  fallbackRoute?: Href;
  initialRecordedAt?: Date;
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => Promise<void> | void;
};

export function useWeightEntryPage(
  period: WeightEntryPeriod,
  locale: AppLocale,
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
  } = useSingleDecimalInput(initialWeight ?? INITIAL_WEIGHT_BY_PERIOD[period]);
  const timeLabel = formatDeviceTime(initialRecordedAt ?? currentDate, locale, timeZone);

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(fallbackRoute);
  }, [fallbackRoute, router]);

  const handleSavePress = useCallback(async () => {
    if (isSaving.current) {
      return;
    }

    isSaving.current = true;

    try {
      await onSave?.({
        recordedAt: initialRecordedAt ? new Date(initialRecordedAt.getTime()) : new Date(),
        weight,
      });
      navigateBack();
    } catch (error: unknown) {
      isSaving.current = false;
      throw error;
    }
  }, [initialRecordedAt, navigateBack, onSave, weight]);

  return {
    handleBackPress: navigateBack,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    timeLabel,
    weight,
  };
}
