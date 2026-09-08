import { formatWeight, gramsPerWeightUnit, type WeightUnit } from '@/shared/utils/weight';
import { recordWeightLimits } from './weightRecord';

/** 自定义键盘按十进制字符串编辑，避免用浮点步进累积误差。 */
export function normalizeWeightInput(value: string): string | null {
  const normalized = value.normalize('NFKC').trim().replace(',', '.');

  if (!/^\d{0,3}(?:\.\d?)?$/.test(normalized)) {
    return null;
  }

  return normalized.startsWith('.') ? `0${normalized}` : normalized.replace(/^0+(?=\d)/, '');
}

export function appendWeightKey(value: string, key: string): string {
  if (key === 'delete') {
    return value.slice(0, -1);
  }

  return normalizeWeightInput(`${value === '0' && key !== '.' ? '' : value}${key}`) ?? value;
}

export function parseWeightInput(
  value: string,
  unit: WeightUnit,
  initialGrams: number | null,
): number | null {
  if (!/^\d{1,3}(?:\.\d?)?$/.test(value)) {
    return null;
  }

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

/** 范围两端向内舍入到 0.1 当前单位，确保显示端点仍在规范克值范围内。 */
export function inputWeightRange(unit: WeightUnit): { min: string; max: string } {
  const factor = gramsPerWeightUnit[unit];

  return {
    min: (Math.ceil((recordWeightLimits.min / factor) * 10) / 10).toFixed(1),
    max: (Math.floor((recordWeightLimits.max / factor) * 10) / 10).toFixed(1),
  };
}
