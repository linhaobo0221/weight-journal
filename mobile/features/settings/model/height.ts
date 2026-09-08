import type { UserSettings } from '@/features/settings/model/userSettings';

export type HeightCommand = {
  readonly heightCm: number | null;
  readonly expectedHeightCm: number | null;
};

export type HeightSaveResult =
  | { readonly kind: 'saved'; readonly settings: UserSettings }
  | { readonly kind: 'conflict' };

/** 可选边界与首次预览独立于滑尺可见窗口。 */
export const heightRange = { min: 100, max: 250, initial: 160, step: 1 } as const;

function isOptionalHeightValid(heightCm: number | null): boolean {
  return heightCm === null || (Number.isSafeInteger(heightCm) && heightCm > 0);
}

export function clampHeight(heightCm: number): number {
  'worklet';

  return Math.min(heightRange.max, Math.max(heightRange.min, Math.round(heightCm)));
}

/** 持久化只校验厘米整数，不把选择器边界新增为数据库约束。 */
export function isHeightCommandValid(command: HeightCommand): boolean {
  return isOptionalHeightValid(command.heightCm) && isOptionalHeightValid(command.expectedHeightCm);
}
