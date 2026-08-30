export const TREND_PERIODS = {
  MONTH: 'month',
  WEEK: 'week',
} as const;

export type TrendPeriod = (typeof TREND_PERIODS)[keyof typeof TREND_PERIODS];
