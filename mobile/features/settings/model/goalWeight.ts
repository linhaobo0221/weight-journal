import { clampRulerTick } from '@/shared/utils/ruler';
import { formatWeight, gramsPerWeightUnit, type WeightUnit } from '@/shared/utils/weight';
import type { UserSettings } from './userSettings';

export type GoalWeightCommand = {
  readonly goalWeightGrams: number | null;
  readonly expectedGoalWeightGrams: number | null;
  readonly weightUnit: WeightUnit;
};

export type GoalWeightSaveResult = { kind: 'saved'; settings: UserSettings } | { kind: 'conflict' };

export const goalPreviewGrams = 58000;

export const goalTicksPerUnit = 10;

export const goalMinTick = 1;

/** 两个克值均接受清空语义，单位必须是当前支持的明确代码。 */
export function isGoalWeightCommandValid(command: GoalWeightCommand): boolean {
  return (
    ['kg', 'jin', 'lb'].includes(command.weightUnit) &&
    [command.goalWeightGrams, command.expectedGoalWeightGrams].every(
      (grams) => grams === null || (Number.isSafeInteger(grams) && grams > 0),
    )
  );
}

/** 沿用正安全整数克的技术边界，不新增医学体重范围。 */
export function getGoalMaxTick(unit: WeightUnit): number {
  return Math.floor((Number.MAX_SAFE_INTEGER - 1) / (gramsPerWeightUnit[unit] / goalTicksPerUnit));
}

/** 滑尺从原始克值派生，显示舍入结果不得回写草稿。 */
export function getGoalTick(grams: number, unit: WeightUnit): number {
  const tick = Math.round(Number(formatWeight(grams, unit)) * goalTicksPerUnit);

  return clampRulerTick({ tick, min: goalMinTick, max: getGoalMaxTick(unit) });
}

/** 仅对用户明确选择按当前单位量化一次，再转为整数克。 */
export function goalTickToGrams(tick: number, unit: WeightUnit): number {
  const selection = clampRulerTick({ tick, min: goalMinTick, max: getGoalMaxTick(unit) });

  return Math.round(selection * (gramsPerWeightUnit[unit] / goalTicksPerUnit));
}
