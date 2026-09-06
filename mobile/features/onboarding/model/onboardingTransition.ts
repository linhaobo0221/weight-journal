import { motion } from '@/shared/constants/motion';

type Curve = readonly [number, number, number, number];
type Transition = { previous: boolean; back: boolean };
const samples = 1024;

/** Solve the specified cubic's x coordinate, retaining all four Figma control values. */
function bezier(progress: number, [x1, y1, x2, y2]: Curve) {
  if (progress <= 0 || progress >= 1) return progress;
  const coordinate = (t: number, a: number, b: number) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  let low = 0;
  let high = 1;
  for (let iteration = 0; iteration < 32; iteration += 1) {
    const t = (low + high) / 2;
    if (coordinate(t, x1, x2) < progress) low = t;
    else high = t;
  }
  return coordinate((low + high) / 2, y1, y2);
}

export function getOnboardingTransitionFrame(progress: number, { previous, back }: Transition) {
  const time = back ? 1 - progress : progress;
  const entering = previous === back;
  const eased = bezier(time, entering ? motion.M02.enterEasing : motion.M02.exitEasing);
  return {
    opacity: entering ? eased : 1 - eased,
    translateX: entering
      ? (back ? -1 : 1) * motion.M02.enterDistance * (1 - eased)
      : (back ? 1 : -1) * motion.M02.exitDistance * eased,
  };
}

/** Native Animated shares one linear clock; dense ranges give each card its own Figma easing. */
export function createOnboardingTransitionRanges(transition: Transition) {
  const inputRange = Array.from({ length: samples + 1 }, (_, index) => index / samples);
  const frames = inputRange.map((progress) => getOnboardingTransitionFrame(progress, transition));
  return {
    inputRange,
    opacity: frames.map((frame) => frame.opacity),
    translateX: frames.map((frame) => frame.translateX),
  };
}
