import { gramsPerWeightUnit, type WeightUnit } from '@/shared/utils/weight';

export const goalPreviewGrams = 58000;
type GoalInput = { kind: 'empty' } | { kind: 'invalid' } | { kind: 'valid'; grams: number };

export function parseGoalInput(text: string, unit: WeightUnit): GoalInput {
  const normalized = text.normalize('NFKC').trim().replace(',', '.');
  if (!normalized) return { kind: 'empty' };
  if (!/^\d+(?:\.\d?)?$/.test(normalized)) return { kind: 'invalid' };
  const grams = Math.round(Number(normalized) * gramsPerWeightUnit[unit]);
  return Number.isSafeInteger(grams) && grams > 0 ? { kind: 'valid', grams } : { kind: 'invalid' };
}
