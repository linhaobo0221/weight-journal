import { describe, expect, it } from 'vitest';

import { createDailyRhythmChartModel } from './createDailyRhythmChartModel';

describe('createDailyRhythmChartModel', () => {
  it('plots all three stages as one ordered line', () => {
    const model = createDailyRhythmChartModel(['63.5', '63.2', '63.8'], 'kg');

    expect(model.points.map((point) => point.displayValue)).toEqual([
      '63.5 kg',
      '63.2 kg',
      '63.8 kg',
    ]);
    expect(model.paths).toEqual([
      `M50 ${model.points[0].y}L150 ${model.points[1].y}L250 ${model.points[2].y}`,
    ]);
    expect(model.points[1].y).toBeGreaterThan(model.points[0].y);
    expect(model.points[2].y).toBeLessThan(model.points[0].y);
  });

  it('keeps the previous-evening slot empty and only joins today when it is missing', () => {
    const model = createDailyRhythmChartModel([null, '63.2', '63.8'], 'kg');

    expect(model.points[0]).toMatchObject({ displayValue: null, hasValue: false, x: 50 });
    expect(model.paths).toEqual([`M150 ${model.points[1].y}L250 ${model.points[2].y}`]);
  });

  it('makes an ordinary 0.2 kg daily change visually legible without leaving the plot', () => {
    const model = createDailyRhythmChartModel([null, '63.3', '63.5'], 'kg');
    const verticalDifference = Math.abs(model.points[1].y - model.points[2].y);

    expect(verticalDifference).toBeGreaterThanOrEqual(10);
    expect(model.points.every((point) => point.y >= 5 && point.y <= 39)).toBe(true);
  });

  it('places equal display values on a finite horizontal middle line', () => {
    const model = createDailyRhythmChartModel(['63.3', '63.3', '63.3'], 'kg');

    expect(model.points.map((point) => point.y)).toEqual([22, 22, 22]);
    expect(model.points.every((point) => Number.isFinite(point.y))).toBe(true);
  });

  it.each([
    ['kg', ['60.0 kg', '59.8 kg', '60.1 kg']],
    ['jin', ['120.0 斤', '119.6 斤', '120.2 斤']],
    ['lb', ['132.3 lb', '131.8 lb', '132.5 lb']],
  ] as const)('formats and preserves geometry order for %s', (unit, expectedLabels) => {
    const model = createDailyRhythmChartModel(['60.0', '59.8', '60.1'], unit);

    expect(model.points.map((point) => point.displayValue)).toEqual(expectedLabels);
    expect(model.points[1].y).toBeGreaterThan(model.points[0].y);
    expect(model.points[2].y).toBeLessThan(model.points[0].y);
    expect(model.points.every((point) => point.y >= 5 && point.y <= 39)).toBe(true);
  });

  it('uses display-rounded values so an invisible difference does not tilt the line', () => {
    const model = createDailyRhythmChartModel(['60.01', '60.02', '60.04'], 'kg');

    expect(model.points.map((point) => point.displayValue)).toEqual([
      '60.0 kg',
      '60.0 kg',
      '60.0 kg',
    ]);
    expect(model.points.map((point) => point.y)).toEqual([22, 22, 22]);
  });

  it('keeps proportional breathing room around a wide three-point range', () => {
    const model = createDailyRhythmChartModel(['55.0', '60.0', '65.0'], 'kg');
    const yCoordinates = model.points.map((point) => point.y);

    expect(Math.min(...yCoordinates)).toBeGreaterThan(9);
    expect(Math.max(...yCoordinates)).toBeLessThan(35);
  });
});
