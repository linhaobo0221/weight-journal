import { describe, expect, it } from 'vitest';

import { calculateEstimatedBmi } from './calculateEstimatedBmi';
import { convertDisplayWeightToKilograms } from './weightUnits';

describe('calculateEstimatedBmi', () => {
  it.each([
    ['61.8', '170.0', '21.4'],
    ['62.4', '170.0', '21.6'],
    ['70.0', '175.0', '22.9'],
  ])(
    'uses kg and the entry height, rounding %s kg at %s cm to %s',
    (weight, heightCmSnapshot, result) => {
      expect(calculateEstimatedBmi({ weight, heightCmSnapshot })).toBe(result);
    },
  );

  it('uses canonical kilograms for every display unit', () => {
    expect(
      calculateEstimatedBmi({
        weight: convertDisplayWeightToKilograms('123.6', 'jin'),
        heightCmSnapshot: '170.0',
      }),
    ).toBe('21.4');
    expect(
      calculateEstimatedBmi({
        weight: convertDisplayWeightToKilograms('150.0', 'lb'),
        heightCmSnapshot: '170.0',
      }),
    ).toBe('23.5');
  });

  it('does not invent a value for a missing record or height', () => {
    expect(calculateEstimatedBmi(null)).toBeNull();
    expect(calculateEstimatedBmi({ weight: '61.8', heightCmSnapshot: null })).toBeNull();
  });

  it.each(['', '0', '-170', 'NaN', 'Infinity'])('rejects invalid height %s', (heightCmSnapshot) => {
    expect(calculateEstimatedBmi({ weight: '61.8', heightCmSnapshot })).toBeNull();
  });

  it.each(['', '0', '-1', 'NaN', 'Infinity'])('rejects invalid weight %s', (weight) => {
    expect(calculateEstimatedBmi({ weight, heightCmSnapshot: '170.0' })).toBeNull();
  });
});
