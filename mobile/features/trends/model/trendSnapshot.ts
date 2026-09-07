import type { RecordPeriod, WeightRecord } from '@/features/records';
import {
  type DateRange,
  listDates,
  type TrendPeriod,
  trendComparisonDate,
  trendRanges,
} from './trendRange';

export type TrendDay = {
  date: string;
  morning: number | null;
  evening: number | null;
  morningChange: number | null;
  eveningChange: number | null;
};
export type TrendData = {
  period: TrendPeriod;
  range: DateRange;
  days: TrendDay[];
  minimum: number | null;
  maximum: number | null;
  morningAverage: number | null;
};

function mean(records: WeightRecord[], period: RecordPeriod): number | null {
  const values = records.filter((record) => record.period === period);
  return values.length
    ? values.reduce((sum, record) => sum + record.grams, 0) / values.length
    : null;
}

/** Statistics stay in grams; only presentation rounds to the selected unit. */
export function buildTrendSnapshot(records: WeightRecord[], today: string) {
  const ranges = trendRanges(today);
  const weights = new Map(
    records.map((record) => [`${record.date}:${record.period}`, record.grams]),
  );
  const weightAt = (date: string | null, period: RecordPeriod) =>
    date === null ? null : (weights.get(`${date}:${period}`) ?? null);
  const within = ({ start, end }: DateRange) =>
    records.filter((record) => record.date >= start && record.date <= end);
  const build = (period: TrendPeriod): TrendData => {
    const range = ranges[period];
    const current = within(range);
    const days = listDates(range).map((date): TrendDay => {
      const previousDate = trendComparisonDate(date, period);
      const morning = weightAt(date, 'morning');
      const evening = weightAt(date, 'evening');
      const change = (value: number | null, slot: RecordPeriod) => {
        const baseline = weightAt(previousDate, slot);
        return value === null || baseline === null ? null : value - baseline;
      };
      return {
        date,
        morning,
        evening,
        morningChange: change(morning, 'morning'),
        eveningChange: change(evening, 'evening'),
      };
    });
    const values = current.map((record) => record.grams);
    return {
      period,
      range,
      days,
      minimum: values.length ? Math.min(...values) : null,
      maximum: values.length ? Math.max(...values) : null,
      morningAverage: mean(current, 'morning'),
    };
  };
  return { today, week: build('week'), month: build('month') };
}

export type TrendSnapshot = ReturnType<typeof buildTrendSnapshot>;
