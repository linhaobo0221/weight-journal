import { useCallback, useMemo, useState } from 'react';

import { getRecordingDateKey } from '@/infra/app-data/recordingDay';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import {
  isHorizontalContentSwipeComplete,
  useHorizontalContentSwitch,
} from '@/shared/hooks/useHorizontalContentSwitch';
import { getEffectiveWeightUnit } from '@/shared/utils/weightUnits';

import { TREND_PERIODS, type TrendPeriod } from '../types';
import { analyzeTrendRecords } from '../utils/analyzeTrendRecords';
import { createTrendChartModel } from '../utils/createTrendChartModel';
import { createTrendsPageViewModel } from '../utils/createTrendsPageViewModel';
import { useTrendRecords } from './useTrendRecords';

function getTrendPeriodSwitchDirection(nextPeriod: TrendPeriod) {
  return nextPeriod === TREND_PERIODS.MONTH ? 'left' : 'right';
}

function getTrendPeriodAfterSwipe(
  value: TrendPeriod,
  horizontalDistance: number,
  horizontalVelocity: number,
): TrendPeriod {
  if (!isHorizontalContentSwipeComplete(horizontalDistance, horizontalVelocity)) {
    return value;
  }

  return value === TREND_PERIODS.WEEK ? TREND_PERIODS.MONTH : TREND_PERIODS.WEEK;
}

export function useTrendsPage() {
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const currentDateKey = getRecordingDateKey(currentDate, timeZone);
  const settingsQuery = useAppSettingsQuery();
  const { fonts, locale, t } = useAppTranslation(settingsQuery.data?.languagePreference);
  const recordsQuery = useTrendRecords(currentDateKey);
  const [period, setPeriod] = useState<TrendPeriod>(TREND_PERIODS.WEEK);
  const {
    handleValueChange: handlePeriodChange,
    isSwitching: isPeriodSwitching,
    panHandlers: periodPanHandlers,
    translateX: periodTranslateX,
  } = useHorizontalContentSwitch({
    getDirection: getTrendPeriodSwitchDirection,
    getValueAfterSwipe: getTrendPeriodAfterSwipe,
    onChange: setPeriod,
    value: period,
  });
  const retry = useCallback(() => {
    recordsQuery.reload();
    settingsQuery.reload();
  }, [recordsQuery.reload, settingsQuery.reload]);

  const viewModel = useMemo(() => {
    if (!settingsQuery.data || !recordsQuery.data) {
      return null;
    }

    const analysis = analyzeTrendRecords(
      recordsQuery.data.records,
      recordsQuery.data.dateContext.periods[period],
    );
    const targetWeightKilograms = settingsQuery.data.targetWeight;
    const chartModel = createTrendChartModel(analysis.series);
    const weightUnit = getEffectiveWeightUnit(settingsQuery.data.weightUnit, locale);
    const chartDateKeys = recordsQuery.data.dateContext.periods[period].chartDateKeys;

    return createTrendsPageViewModel({
      analysis,
      chartDateKeys,
      chartModel,
      locale,
      period,
      t,
      targetWeightKilograms,
      weightUnit,
    });
  }, [locale, period, recordsQuery.data, settingsQuery.data, t]);

  return {
    languagePreference: settingsQuery.data?.languagePreference,
    error: recordsQuery.error ?? settingsQuery.error,
    fonts,
    handlePeriodChange,
    isPeriodSwitching,
    periodPanHandlers,
    period,
    periodTranslateX,
    retry,
    viewModel,
  };
}
