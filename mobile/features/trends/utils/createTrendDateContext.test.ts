import { describe, expect, it } from 'vitest';

import { TREND_PERIODS } from '../types';
import { createTrendDateContext } from './createTrendDateContext';

describe('createTrendDateContext', () => {
  it('creates the exact Monday-to-Sunday range across a month boundary', () => {
    const context = createTrendDateContext('2026-09-01').periods[TREND_PERIODS.WEEK];

    expect(context.chartDateKeys).toEqual([
      '2026-08-31',
      '2026-09-01',
      '2026-09-02',
      '2026-09-03',
      '2026-09-04',
      '2026-09-05',
      '2026-09-06',
    ]);
    expect(context.elapsedDateKeys).toEqual(['2026-08-31', '2026-09-01']);
    expect(context.previousDateKeys).toEqual(['2026-08-24', '2026-08-25']);
  });

  it('creates seven dates across a year boundary', () => {
    const context = createTrendDateContext('2026-01-01').periods[TREND_PERIODS.WEEK];

    expect(context.chartDateKeys).toEqual([
      '2025-12-29',
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
      '2026-01-04',
    ]);
    expect(context.chartDateKeys).toHaveLength(7);
  });

  it.each([
    ['2024-03-31', 31, 29, '2024-02-01', '2024-02-29', '2024-03-29'],
    ['2025-03-31', 31, 28, '2025-02-01', '2025-02-28', '2025-03-28'],
    ['2026-01-31', 31, 31, '2025-12-01', '2025-12-31', '2026-01-31'],
    ['2024-02-29', 29, 29, '2024-01-01', '2024-01-29', '2024-02-29'],
  ] as const)(
    'compares equally many calendar days at %s without truncating the chart',
    (today, dayCount, comparisonCount, previousStart, previousEnd, currentEnd) => {
      const context = createTrendDateContext(today);
      const month = context.periods.month;
      expect(month.chartDateKeys).toHaveLength(dayCount);
      expect(month.elapsedDateKeys).toHaveLength(dayCount);
      expect(month.previousDateKeys).toHaveLength(comparisonCount);
      expect(month.comparisonCurrentDateKeys).toHaveLength(comparisonCount);
      expect(month.previousDateKeys[0]).toBe(previousStart);
      expect(month.previousDateKeys.at(-1)).toBe(previousEnd);
      expect(month.comparisonCurrentDateKeys.at(-1)).toBe(currentEnd);
      expect(context.queryRange).toEqual({ startDateKey: previousStart, endDateKey: today });
    },
  );

  it('rejects malformed and impossible recording dates', () => {
    for (const date of ['invalid', '2025-02-29', '2026-04-31', '2026-1-01']) {
      expect(() => createTrendDateContext(date)).toThrow('Invalid trend date key');
    }
  });
});
