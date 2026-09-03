import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { AppLocale } from '@/shared/constants/translations';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';
import type { Translate } from '@/shared/hooks/useAppTranslation';
import { getWeightDeltaTone } from '@/shared/utils/weightDeltaTone';
import {
  formatWeightAxisValue,
  formatWeightDelta,
  formatWeightWithUnit,
} from '@/shared/utils/weightUnits';

import {
  TREND_PERIODS,
  type TrendAnalysis,
  type TrendChartModel,
  type TrendInsightViewModel,
  type TrendPeriod,
  type TrendsPageViewModel,
} from '../types';
import { formatTrendMonth, formatTrendWeekRange } from './formatTrendPeriod';

type CreateTrendsPageViewModelInput = {
  analysis: TrendAnalysis;
  chartDateKeys: readonly string[];
  chartModel: TrendChartModel;
  locale: AppLocale;
  period: TrendPeriod;
  t: Translate;
  targetWeightKilograms: string | null;
  weightUnit: AppWeightUnit;
};

function createInsightViewModel(
  analysis: TrendAnalysis,
  period: TrendPeriod,
  t: Translate,
  weightUnit: AppWeightUnit,
): TrendInsightViewModel {
  const isWeek = period === TREND_PERIODS.WEEK;
  const currentPeriod = t(isWeek ? 'trends.currentWeek' : 'trends.currentMonth');
  const previousPeriod = t(isWeek ? 'trends.previousWeek' : 'trends.previousMonth');
  const absoluteDelta = formatWeightWithUnit(
    Math.abs(analysis.comparisonDeltaKilograms ?? 0),
    weightUnit,
  );
  const periodOptions = { currentPeriod, previousPeriod };
  const comparisonOptions = { ...periodOptions, delta: absoluteDelta };

  switch (analysis.insightKind) {
    case 'stable':
      return {
        body: t('trends.stableInsightBody', comparisonOptions),
        title: t('trends.stableInsightTitle'),
      };
    case 'gradual-decrease':
      return {
        body: t('trends.decreaseInsightBody', comparisonOptions),
        title: t('trends.gradualDecreaseInsightTitle'),
      };
    case 'gradual-increase':
      return {
        body: t('trends.increaseInsightBody', comparisonOptions),
        title: t('trends.gradualIncreaseInsightTitle'),
      };
    case 'notable-decrease':
      return {
        body: t('trends.decreaseInsightBody', comparisonOptions),
        title: t('trends.notableDecreaseInsightTitle'),
      };
    case 'notable-increase':
      return {
        body: t('trends.increaseInsightBody', comparisonOptions),
        title: t('trends.notableIncreaseInsightTitle'),
      };
    case 'fluctuating':
      return {
        body: t('trends.fluctuatingInsightBody', { currentPeriod }),
        title: t('trends.fluctuatingInsightTitle'),
      };
    default:
      return {
        body: t('trends.insufficientInsightBody', periodOptions),
        title: t('trends.insufficientInsightTitle'),
      };
  }
}

export function createTrendsPageViewModel({
  analysis,
  chartDateKeys,
  chartModel,
  locale,
  period,
  t,
  targetWeightKilograms,
  weightUnit,
}: CreateTrendsPageViewModelInput): TrendsPageViewModel {
  const isWeek = period === TREND_PERIODS.WEEK;
  const comparisonPrefix = t(
    isWeek ? 'trends.weeklyComparisonPrefix' : 'trends.monthlyComparisonPrefix',
  );
  const averageValue =
    analysis.averageMorningKilograms === null
      ? UNAVAILABLE_NUMERIC_VALUE
      : formatWeightWithUnit(analysis.averageMorningKilograms, weightUnit);
  const fluctuationValue =
    analysis.fluctuationKilograms === null
      ? UNAVAILABLE_NUMERIC_VALUE
      : formatWeightWithUnit(analysis.fluctuationKilograms, weightUnit);
  const axisLabels = (
    chartModel.hasRecordedData
      ? chartModel.ticks.map((tick) => formatWeightAxisValue(tick.valueKilograms, weightUnit))
      : [UNAVAILABLE_NUMERIC_VALUE, UNAVAILABLE_NUMERIC_VALUE, UNAVAILABLE_NUMERIC_VALUE]
  ) as [string, string, string];

  return {
    axisLabels,
    chartModel,
    comparisonLabel:
      analysis.comparisonDeltaKilograms === null
        ? `${comparisonPrefix} ${UNAVAILABLE_NUMERIC_VALUE}`
        : `${comparisonPrefix} ${formatWeightDelta(analysis.comparisonDeltaKilograms, weightUnit)}`,
    comparisonTone: getWeightDeltaTone(analysis.comparisonDeltaKilograms),
    emptyChartLabel: t('trends.emptyChart'),
    eveningLegend: t('trends.eveningLegend'),
    goalText: `${t('trends.goalLabel')} ${
      targetWeightKilograms === null
        ? t('targetWeight.unset')
        : formatWeightWithUnit(targetWeightKilograms, weightUnit)
    }`,
    insight: createInsightViewModel(analysis, period, t, weightUnit),
    monthLabel: t('trends.month'),
    morningLegend: t('trends.morningLegend'),
    periodLabel: isWeek
      ? formatTrendWeekRange(chartDateKeys, locale)
      : formatTrendMonth(chartDateKeys, locale),
    recordCountLabel: t('trends.recordCount', {
      expected: analysis.expectedRecordCount,
      recorded: analysis.recordCount,
    }),
    stats: [
      {
        emphasized: true,
        label: t(isWeek ? 'trends.weeklyAverageLabel' : 'trends.monthlyAverageLabel'),
        value: averageValue,
      },
      {
        emphasized: false,
        label: t('trends.fluctuationLabel'),
        value: fluctuationValue,
      },
      {
        emphasized: true,
        label: t('trends.completionRateLabel'),
        value: `${analysis.completionRate}%`,
      },
    ],
    title: t('trends.title'),
    weekLabel: t('trends.week'),
  };
}
