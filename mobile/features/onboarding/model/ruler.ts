type GetRulerSlotTickInput = {
  position: number;
  slot: number;
  count: number;
  interval: number;
};

type ClampRulerTickInput = {
  tick: number;
  min: number;
  max: number;
};

/** 滑尺内部使用整数刻度，业务单位换算由调用方负责。 */
export function clampRulerTick({ tick, min, max }: ClampRulerTickInput): number {
  'worklet';

  return Math.min(max, Math.max(min, Math.round(tick)));
}

/** 复用有界数量的槽位，只在离开可见窗口后重新分配位置。 */
export function getRulerSlotTick({
  position,
  slot,
  count,
  interval,
}: GetRulerSlotTickInput): number {
  'worklet';

  const first = Math.floor(position / interval) - Math.floor(count / 2);

  return (first + ((((slot - first) % count) + count) % count)) * interval;
}
