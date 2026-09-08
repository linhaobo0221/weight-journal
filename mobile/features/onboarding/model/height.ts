/** Selection bounds and the first preview are independent of the ruler's visible window. */
export const heightRange = { min: 100, max: 250, initial: 160, step: 1 } as const;

export function clampHeight(cm: number): number {
  'worklet';

  return Math.min(heightRange.max, Math.max(heightRange.min, Math.round(cm)));
}
