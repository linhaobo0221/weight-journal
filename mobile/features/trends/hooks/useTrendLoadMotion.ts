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

/** M10 applies when the first complete snapshot replaces loading, not on date/period changes. */
export function useTrendLoadMotion(ready: boolean, active: boolean) {
  const { reduceMotion, appActive } = useMotionPreferences();
  const wasReady = useRef(ready);
  const opacity = useSharedValue(1);

  useLayoutEffect(() => {
    const completed = ready && !wasReady.current;
    wasReady.current = ready;
    cancelAnimation(opacity);
    if (completed && active && appActive && !reduceMotion) {
      opacity.value = 0;
      opacity.value = withTiming(1, {
        duration: motion.M10.resultDuration,
        easing: Easing.bezier(...motion.M10.easing),
      });
    } else {
      opacity.value = 1;
    }
    return () => cancelAnimation(opacity);
  }, [ready, active, appActive, reduceMotion, opacity]);

  return useAnimatedStyle(() => ({ opacity: opacity.value }));
}
