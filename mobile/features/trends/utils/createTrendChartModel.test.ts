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

function createMorningSeries(
  values: readonly (number | null)[],
  totalDayCount = values.length,
): readonly TrendSeriesDatum[] {
  return Array.from({ length: totalDayCount }, (_, index) => ({
    dateKey: `day-${index + 1}`,
    eveningKilograms: null,
    morningKilograms: values[index] ?? null,
  }));
}

function getAxisSpan(model: ReturnType<typeof createTrendChartModel>): number {
  return model.ticks[0].valueKilograms - model.ticks[2].valueKilograms;
}

describe('createTrendChartModel', () => {
  it('derives the vertical range only from recorded weights', () => {
    const model = createTrendChartModel(recordedSeries);

    expect(model.ticks.map((tick) => tick.valueKilograms)).toEqual([64.5, 63.5, 62.5]);
    expect(model).not.toHaveProperty('targetY');
  });

  it('keeps small changes visible without exaggerating moderate changes', () => {
    const smallChangeModel = createTrendChartModel(createMorningSeries([64.8, 65.0], 7));
    const moderateChangeModel = createTrendChartModel(createMorningSeries([64.5, 65.2], 7));
    const smallDataHeightRatio = 0.2 / getAxisSpan(smallChangeModel);
    const moderateDataHeightRatio = 0.7 / getAxisSpan(moderateChangeModel);

    expect(smallDataHeightRatio).toBeGreaterThanOrEqual(0.08);
    expect(smallDataHeightRatio).toBeLessThanOrEqual(0.15);
    expect(moderateDataHeightRatio).toBeGreaterThanOrEqual(0.2);
    expect(moderateDataHeightRatio).toBeLessThanOrEqual(0.25);
    expect(getAxisSpan(moderateChangeModel)).toBeGreaterThan(getAxisSpan(smallChangeModel));
  });

  it('produces three exact, evenly spaced tick values', () => {
    const model = createTrendChartModel(createMorningSeries([64.5, 65.2], 7));
    const tickValues = model.ticks.map((tick) => tick.valueKilograms);

    expect(tickValues).toEqual([66.5, 65, 63.5]);
    expect(tickValues[0] - tickValues[1]).toBe(tickValues[1] - tickValues[2]);
  });

  it('caps a large range below forty percent of the chart height', () => {
    const model = createTrendChartModel(createMorningSeries([63, 66], 7));

    expect(3 / getAxisSpan(model)).toBeLessThanOrEqual(0.4);
  });

  it('uses the same vertical scale for the same values in week and month views', () => {
    const weekModel = createTrendChartModel(createMorningSeries([64.5, 65.2], 7));
    const monthModel = createTrendChartModel(createMorningSeries([64.5, 65.2], 31));

    expect(monthModel.ticks).toEqual(weekModel.ticks);
  });

  it('keeps an empty chart data-neutral', () => {
    const model = createTrendChartModel([]);

    expect(model.hasRecordedData).toBe(false);
    expect(model.morning).toEqual({ isolatedPoints: [], paths: [] });
    expect(model.evening).toEqual({ isolatedPoints: [], paths: [] });
  });
});
