/** 小时和分钟分别循环，跨过零点也不向另一列进位。 */
export function wrapTimeValue(value: number, count: number): number {
  'worklet';

  return ((Math.round(value) % count) + count) % count;
}

export function formatTimePart(value: number): string {
  'worklet';

  return String(value).padStart(2, '0');
}
