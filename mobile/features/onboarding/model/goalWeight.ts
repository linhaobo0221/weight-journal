import { clampRulerTick } from '@/features/onboarding/model/ruler';
import { formatWeight, gramsPerWeightUnit, type WeightUnit } from '@/shared/utils/weight';

export const goalPreviewGrams = 58000;

export const goalTicksPerUnit = 10;

export const goalMinTick = 1;

/** Preserve the existing positive safe-integer gram boundary, without adding a medical range. */
export function getGoalMaxTick(unit: WeightUnit): number {
  return Math.floor((Number.MAX_SAFE_INTEGER - 1) / (gramsPerWeightUnit[unit] / goalTicksPerUnit));
}

/** Derive the ruler from the original grams; display rounding never writes back to the draft. */
export function getGoalTick(grams: number, unit: WeightUnit): number {
  const tick = Math.round(Number(formatWeight(grams, unit)) * goalTicksPerUnit);

  return clampRulerTick(tick, goalMinTick, getGoalMaxTick(unit));
}

/** Quantize only an explicit selection, once, in the selected unit. */
export function goalTickToGrams(tick: number, unit: WeightUnit): number {
  const selection = clampRulerTick(tick, goalMinTick, getGoalMaxTick(unit));

  return Math.round(selection * (gramsPerWeightUnit[unit] / goalTicksPerUnit));
}
