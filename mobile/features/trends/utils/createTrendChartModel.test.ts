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
    expect(model.morning.points).toHaveLength(2);
    expect(model.evening.points).toHaveLength(1);
    expect(model).not.toHaveProperty('targetY');
  });

  it('exposes every recorded value as a solid node without bridging missing dates', () => {
    const model = createTrendChartModel(createMorningSeries([64, 64.2, null, 64.1], 7));

    expect(model.morning.points).toEqual([
      { x: 36, y: 80 },
      { x: 81, y: 70 },
      { x: 171, y: 75 },
    ]);
    expect(model.morning.paths).toHaveLength(1);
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

  it('uses larger weekly nodes and compact monthly nodes', () => {
    const weekModel = createTrendChartModel(createMorningSeries([64.5, 65.2], 7));
    const monthModel = createTrendChartModel(createMorningSeries([64.5, 65.2], 31));

    expect(weekModel.pointMetrics).toEqual({
      eveningRadius: 4,
      morningRadius: 4.5,
      strokeWidth: 1.5,
    });
    expect(monthModel.pointMetrics).toEqual({
      eveningRadius: 2.25,
      morningRadius: 2.5,
      strokeWidth: 0.75,
    });
  });

  it('keeps an empty chart data-neutral', () => {
    const model = createTrendChartModel([]);

    expect(model.hasRecordedData).toBe(false);
    expect(model.morning).toEqual({ paths: [], points: [] });
    expect(model.evening).toEqual({ paths: [], points: [] });
  });
});
