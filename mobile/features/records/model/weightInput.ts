import { formatWeight, gramsPerWeightUnit, type WeightUnit } from '@/shared/utils/weight';
import { recordWeightLimits } from './weightRecord';

/** Custom keypad decimal editing; values never accumulate floating-point steps. */
export function normalizeWeightInput(value: string): string | null {
  const normalized = value.normalize('NFKC').trim().replace(',', '.');

  if (!/^\d{0,3}(?:\.\d?)?$/.test(normalized)) return null;

  return normalized.startsWith('.') ? `0${normalized}` : normalized.replace(/^0+(?=\d)/, '');
}

export function appendWeightKey(value: string, key: string): string {
  if (key === 'delete') return value.slice(0, -1);

  return normalizeWeightInput(`${value === '0' && key !== '.' ? '' : value}${key}`) ?? value;
}

export function parseWeightInput(
  value: string,
  unit: WeightUnit,
  initialGrams: number | null,
): number | null {
  if (!/^\d{1,3}(?:\.\d?)?$/.test(value)) return null;

  const grams =
    initialGrams !== null && value === formatWeight(initialGrams, unit)
      ? initialGrams
      : Math.round(Number(value) * gramsPerWeightUnit[unit]);

  return Number.isSafeInteger(grams) &&
    grams >= recordWeightLimits.min &&
    grams <= recordWeightLimits.max
    ? grams
    : null;
}

/** Inward rounding keeps both displayed 0.1-unit endpoints within the canonical kg range. */
export function inputWeightRange(unit: WeightUnit): { min: string; max: string } {
  const factor = gramsPerWeightUnit[unit];

  return {
    min: (Math.ceil((recordWeightLimits.min / factor) * 10) / 10).toFixed(1),
    max: (Math.floor((recordWeightLimits.max / factor) * 10) / 10).toFixed(1),
  };
}
