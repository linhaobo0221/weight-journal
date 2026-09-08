import { useLayoutEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** 日期背景渐显不移动日号，也不改变任何测量值。 */
export function useSelectionOpacity(selected: boolean, active: boolean) {
  const { reduceMotion } = useMotionPreferences();

  const previous = useRef(selected);

  const opacity = useSharedValue(selected ? 1 : 0);

  useLayoutEffect(() => {
    cancelAnimation(opacity);

    const animate = selected && !previous.current && active && !reduceMotion;

    previous.current = selected;

    const destination = selected ? 1 : 0;

    opacity.value = animate
      ? withTiming(1, {
          duration: motion.M06.selectionDuration,
          easing: Easing.bezier(...motion.M06.easing),
        })
      : destination;

    return () => cancelAnimation(opacity);
  }, [selected, active, reduceMotion, opacity]);

  return useAnimatedStyle(() => ({ opacity: opacity.value }));
}
