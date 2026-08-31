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
});
