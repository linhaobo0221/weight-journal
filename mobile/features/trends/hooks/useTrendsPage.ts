import { useCallback, useMemo, useState } from 'react';

import { useTargetWeight } from '@/features/target-weight/context/TargetWeightContext';
import { TREND_PERIODS, type TrendPeriod } from '@/features/trends/types';
import {
  formatCurrentMonth,
  formatCurrentWeekRange,
} from '@/features/trends/utils/formatTrendPeriod';
import type { AppLocale } from '@/shared/constants/translations';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';

export function useTrendsPage(locale: AppLocale) {
  const { targetWeight } = useTargetWeight();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const [period, setPeriod] = useState<TrendPeriod>(TREND_PERIODS.WEEK);

  const periodLabel = useMemo(
    () =>
      period === TREND_PERIODS.WEEK
        ? formatCurrentWeekRange(currentDate, locale, timeZone)
        : formatCurrentMonth(currentDate, locale, timeZone),
    [currentDate, locale, period, timeZone],
  );

  const handlePeriodChange = useCallback((nextPeriod: TrendPeriod) => {
    setPeriod(nextPeriod);
  }, []);

  return {
    handlePeriodChange,
    period,
    periodLabel,
    targetWeight,
  };
}
