import { useCallback, useMemo, useState } from 'react';

import { getRecordingDateKey } from '@/infra/app-data/recordingDay';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { getEffectiveWeightUnit } from '@/shared/utils/weightUnits';

import { TREND_PERIODS, type TrendPeriod } from '../types';
import { analyzeTrendRecords } from '../utils/analyzeTrendRecords';
import { createTrendChartModel } from '../utils/createTrendChartModel';
import { createTrendsPageViewModel } from '../utils/createTrendsPageViewModel';
import { useTrendRecords } from './useTrendRecords';

export function useTrendsPage() {
  const { fonts, locale, systemLanguageCode, t } = useAppTranslation();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const currentDateKey = getRecordingDateKey(currentDate, timeZone);
  const settingsQuery = useAppSettingsQuery();
  const recordsQuery = useTrendRecords(currentDateKey);
  const [period, setPeriod] = useState<TrendPeriod>(TREND_PERIODS.WEEK);

  const handlePeriodChange = useCallback((nextPeriod: TrendPeriod) => {
    setPeriod(nextPeriod);
  }, []);

  const viewModel = useMemo(() => {
    if (!settingsQuery.data || !recordsQuery.data) {
      return null;
    }

    const analysis = analyzeTrendRecords(
      recordsQuery.data.records,
      recordsQuery.data.dateContext.periods[period],
    );
    const targetWeightKilograms = settingsQuery.data.targetWeight;
    const chartModel = createTrendChartModel(
      analysis.series,
      targetWeightKilograms === null ? null : Number(targetWeightKilograms),
    );
    const weightUnit = getEffectiveWeightUnit(settingsQuery.data.weightUnit, systemLanguageCode);
    const logicalCurrentDate = new Date(`${currentDateKey}T12:00:00.000Z`);

    return createTrendsPageViewModel({
      analysis,
      chartModel,
      currentDate: logicalCurrentDate,
      locale,
      period,
      t,
      targetWeightKilograms,
      weightUnit,
    });
  }, [
    currentDateKey,
    locale,
    period,
    recordsQuery.data,
    settingsQuery.data,
    systemLanguageCode,
    t,
  ]);

  return {
    error: recordsQuery.error ?? settingsQuery.error,
    fonts,
    handlePeriodChange,
    period,
    viewModel,
  };
}
