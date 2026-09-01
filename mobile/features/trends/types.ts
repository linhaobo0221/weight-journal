import type { WeightDeltaTone } from '@/shared/utils/weightDeltaTone';

export const TREND_PERIODS = {
  MONTH: 'month',
  WEEK: 'week',
} as const;

export type TrendPeriod = (typeof TREND_PERIODS)[keyof typeof TREND_PERIODS];

export type TrendDateRange = {
  endDateKey: string;
  startDateKey: string;
};

export type TrendPeriodDateContext = {
  chartDateKeys: readonly string[];
  comparisonCurrentDateKeys: readonly string[];
  elapsedDateKeys: readonly string[];
  previousDateKeys: readonly string[];
};

export type TrendDateContext = {
  periods: Record<TrendPeriod, TrendPeriodDateContext>;
  queryRange: TrendDateRange;
};

export type TrendSeriesDatum = {
  dateKey: string;
  eveningKilograms: number | null;
  morningKilograms: number | null;
};

export type TrendInsightKind =
  | 'fluctuating'
  | 'gradual-decrease'
  | 'gradual-increase'
  | 'insufficient'
  | 'notable-decrease'
  | 'notable-increase'
  | 'stable';

export type TrendAnalysis = {
  averageMorningKilograms: number | null;
  comparisonDeltaKilograms: number | null;
  completionRate: number;
  expectedRecordCount: number;
  fluctuationKilograms: number | null;
  insightKind: TrendInsightKind;
  recordCount: number;
  series: readonly TrendSeriesDatum[];
};

export type TrendChartCoordinate = {
  x: number;
  y: number;
};

export type TrendChartSeriesModel = {
  paths: readonly string[];
  points: readonly TrendChartCoordinate[];
};

export type TrendChartPointMetrics = {
  eveningRadius: number;
  morningRadius: number;
  strokeWidth: number;
};

export type TrendChartTick = {
  valueKilograms: number;
  y: number;
};

export type TrendChartModel = {
  evening: TrendChartSeriesModel;
  hasRecordedData: boolean;
  morning: TrendChartSeriesModel;
  pointMetrics: TrendChartPointMetrics;
  ticks: readonly [TrendChartTick, TrendChartTick, TrendChartTick];
};

export type TrendStat = {
  emphasized: boolean;
  label: string;
  value: string;
};

export type TrendInsightViewModel = {
  body: string;
  title: string;
};

export type TrendsPageViewModel = {
  axisLabels: readonly [string, string, string];
  chartModel: TrendChartModel;
  comparisonLabel: string;
  comparisonTone: WeightDeltaTone;
  emptyChartLabel: string;
  eveningLegend: string;
  goalText: string;
  insight: TrendInsightViewModel;
  monthLabel: string;
  morningLegend: string;
  periodLabel: string;
  recordCountLabel: string;
  stats: readonly TrendStat[];
  title: string;
  weekLabel: string;
};
