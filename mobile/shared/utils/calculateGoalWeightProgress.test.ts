import { describe, expect, it } from 'vitest';

import { calculateGoalWeightProgress } from './calculateGoalWeightProgress';

describe('goal progress from stored kilogram facts', () => {
  it.each([
    ['70', '65', '60', 50, 5, false],
    ['60', '65', '70', 50, 5, false],
    ['70', '72', '60', 0, 12, false],
    ['60', '58', '70', 0, 12, false],
    ['70', '59', '60', 100, 0, true],
    ['60', '71', '70', 100, 0, true],
    ['60', '60', '60', 100, 0, true],
    ['60', '61', '60', 0, 1, false],
    ['60', '59', '60', 0, 1, false],
    ['63', '62', '60', 33, 2, false],
  ] as const)(
    'start %s, current %s, target %s gives %s%%',
    (startWeight, currentWeight, targetWeight, progressPercent, remainingKilograms, isReached) => {
      expect(calculateGoalWeightProgress({ startWeight, currentWeight, targetWeight })).toEqual({
        isReached,
        progressPercent,
        remainingKilograms,
      });
    },
  );

  it('allows progress to retreat and changing the goal keeps the same starting weight', () => {
    const calculate = (currentWeight: string, targetWeight = '60') =>
      calculateGoalWeightProgress({ currentWeight, startWeight: '70', targetWeight });
    expect(calculate('64').progressPercent).toBe(60);
    expect(calculate('66').progressPercent).toBe(40);
    expect(calculate('66', '50').progressPercent).toBe(20);
  });

  it.each([null, '', '0', '-1', 'invalid', 'NaN', 'Infinity'])(
    'does not calculate when any required fact is %s',
    (invalid) => {
      for (const field of ['startWeight', 'currentWeight', 'targetWeight'] as const) {
        expect(
          calculateGoalWeightProgress({
            currentWeight: '65',
            startWeight: '70',
            targetWeight: '60',
            [field]: invalid,
          }),
        ).toEqual({ isReached: false, progressPercent: null, remainingKilograms: null });
      }
    },
  );
});
