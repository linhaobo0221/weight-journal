import { useLayoutEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** Crossfade complete snapshots, never their coordinates or measurement values. */
export function useTrendTransition(
  transition: number,
  pending: boolean,
  active: boolean,
  finish: (id: number) => void,
) {
  const { reduceMotion, appActive } = useMotionPreferences();
  const progress = useSharedValue(1);
  useLayoutEffect(() => {
    cancelAnimation(progress);
    if (!pending || !active || !appActive || reduceMotion) {
      progress.value = 1;
      if (pending) finish(transition);
    } else {
      progress.value = 0;
      progress.value = withTiming(
        1,
        { duration: motion.M05.contentDuration, easing: Easing.linear },
        (finished) => {
          if (finished) scheduleOnRN(finish, transition);
        },
      );
    }
    return () => cancelAnimation(progress);
  }, [transition, pending, active, appActive, reduceMotion, finish, progress]);
  return {
    currentStyle: useAnimatedStyle(() => ({ opacity: progress.value })),
    previousStyle: useAnimatedStyle(() => ({ opacity: 1 - progress.value })),
  };
}
