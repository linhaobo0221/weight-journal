import { useLayoutEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useMotionPreferences } from './MotionPreferences';

type SelectionIndicatorOptions = {
  x: number;
  width: number;
  active: boolean;
  durationMs: number;
  easing: readonly [number, number, number, number];
};

/** 共用 M05/M06/M07 选中滑动；首次测量和尺寸变化不执行补间。 */
export function useSelectionIndicator({
  x,
  width,
  active,
  durationMs,
  easing,
}: SelectionIndicatorOptions) {
  const { reduceMotion, appActive } = useMotionPreferences();

  const position = useSharedValue(x);

  const lastWidth = useRef(0);

  useLayoutEffect(() => {
    cancelAnimation(position);

    const animate =
      width > 0 && width === lastWidth.current && active && appActive && !reduceMotion;

    position.value = animate
      ? withTiming(x, { duration: durationMs, easing: Easing.bezier(...easing) })
      : x;

    lastWidth.current = width;

    return () => cancelAnimation(position);
  }, [x, width, active, appActive, reduceMotion, durationMs, easing, position]);

  return useAnimatedStyle(() => ({ transform: [{ translateX: position.value }] }));
}
