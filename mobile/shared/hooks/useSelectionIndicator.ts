import { useLayoutEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useMotionPreferences } from './MotionPreferences';

/** Shared M05/M06/M07 sliding selection; initial measurement and resizing never animate. */
export function useSelectionIndicator(
  x: number,
  width: number,
  active: boolean,
  duration: number,
  easing: readonly [number, number, number, number],
) {
  const { reduceMotion, appActive } = useMotionPreferences();

  const position = useSharedValue(x);

  const lastWidth = useRef(0);

  useLayoutEffect(() => {
    cancelAnimation(position);

    const animate =
      width > 0 && width === lastWidth.current && active && appActive && !reduceMotion;

    position.value = animate ? withTiming(x, { duration, easing: Easing.bezier(...easing) }) : x;
    lastWidth.current = width;

    return () => cancelAnimation(position);
  }, [x, width, active, appActive, reduceMotion, duration, easing, position]);

  return useAnimatedStyle(() => ({ transform: [{ translateX: position.value }] }));
}
