/** Rulers operate in integer ticks; the caller owns the business unit conversion. */
export function clampRulerTick(tick: number, min: number, max: number): number {
  'worklet';

  return Math.min(max, Math.max(min, Math.round(tick)));
}

/** Reuse a bounded set of slots, moving each only while it is outside the visible window. */
export function getRulerSlotTick(
  position: number,
  slot: number,
  count: number,
  interval: number,
): number {
  'worklet';

  const first = Math.floor(position / interval) - Math.floor(count / 2);

  return (first + ((((slot - first) % count) + count) % count)) * interval;
}
