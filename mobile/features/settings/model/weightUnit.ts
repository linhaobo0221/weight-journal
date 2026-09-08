import type { UserSettings } from '@/features/settings/model/userSettings';
import { type WeightUnit, weightUnits } from '@/shared/utils/weight';

export type WeightUnitCommand = {
  readonly weightUnit: WeightUnit;
  readonly expectedWeightUnit: WeightUnit;
};

export type WeightUnitSaveResult =
  | { readonly kind: 'saved'; readonly settings: UserSettings }
  | { readonly kind: 'conflict' };

/** 单位只控制显示，命令不携带换算后的重量或其他设置字段。 */
export function isWeightUnitCommandValid(command: WeightUnitCommand): boolean {
  return (
    weightUnits.includes(command.weightUnit) && weightUnits.includes(command.expectedWeightUnit)
  );
}
