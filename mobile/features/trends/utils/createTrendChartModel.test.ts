import { describe, expect, it } from 'vitest';

import type { TrendSeriesDatum } from '../types';
import { createTrendChartModel } from './createTrendChartModel';

const recordedSeries: readonly TrendSeriesDatum[] = [
  {
    dateKey: '2026-08-31',
    eveningKilograms: 63.5,
    morningKilograms: 63.3,
  },
  {
    dateKey: '2026-09-01',
    eveningKilograms: null,
    morningKilograms: 63.4,
  },
];

describe('createTrendChartModel', () => {
  it('derives the vertical range only from recorded weights', () => {
    const model = createTrendChartModel(recordedSeries);

    expect(model.ticks.map((tick) => tick.valueKilograms)).toEqual([64.5, 63.25, 62]);
    expect(model).not.toHaveProperty('targetY');
  });

  it('keeps an empty chart data-neutral', () => {
    const model = createTrendChartModel([]);

    expect(model.hasRecordedData).toBe(false);
    expect(model.morning).toEqual({ isolatedPoints: [], paths: [] });
    expect(model.evening).toEqual({ isolatedPoints: [], paths: [] });
  });
});
