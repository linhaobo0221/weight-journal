/** Cyclic wheels keep the hour and minute independent, including when crossing zero. */
export function wrapTimeValue(value: number, count: number): number {
  'worklet';

  return ((Math.round(value) % count) + count) % count;
}

export function formatTimePart(value: number): string {
  'worklet';

  return String(value).padStart(2, '0');
}
