import { useRouter } from 'expo-router';
import { useCallback } from 'react';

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
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => void;
};

export function useWeightEntryPage(
  period: WeightEntryPeriod,
  locale: AppLocale,
  options: UseWeightEntryPageOptions = {},
) {
  const router = useRouter();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const {
    displayValue: weight,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
  } = useSingleDecimalInput(options.initialWeight ?? INITIAL_WEIGHT_BY_PERIOD[period]);
  const timeLabel = formatDeviceTime(currentDate, locale, timeZone);

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.today);
  }, [router]);

  const handleSavePress = useCallback(() => {
    options.onSave?.({ recordedAt: new Date(), weight });
    navigateBack();
  }, [navigateBack, options.onSave, weight]);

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
