/** Input bounds are independent of the Figma ruler's visible window. */
export const heightRange = { min: 100, max: 250, initial: 170, step: 1 } as const;

export type HeightInput = { kind: 'empty' } | { kind: 'invalid' } | { kind: 'valid'; cm: number };

export function parseHeightInput(text: string): HeightInput {
  const normalized = text
    .trim()
    .replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0));
  if (normalized === '') return { kind: 'empty' };
  if (!/^[0-9]{1,3}$/.test(normalized)) return { kind: 'invalid' };
  const cm = Number(normalized);
  if (cm < heightRange.min || cm > heightRange.max) return { kind: 'invalid' };
  return { kind: 'valid', cm };
}

export function clampHeight(cm: number): number {
  'worklet';
  return Math.min(heightRange.max, Math.max(heightRange.min, Math.round(cm)));
}
