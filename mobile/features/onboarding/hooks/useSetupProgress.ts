import { useIsFocused } from 'expo-router/react-navigation';
import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** M02 reveals only the active setup segment and settles it when motion is interrupted. */
export function useSetupProgress() {
  const { reduceMotion, appActive } = useMotionPreferences();
  const focused = useIsFocused();
  const opacity = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion || !focused || !appActive) {
      cancelAnimation(opacity);
      opacity.set(1);
      return;
    }
    opacity.set(
      withTiming(1, {
        duration: motion.M02.stepDuration,
        easing: Easing.bezier(...motion.M02.enterEasing),
        reduceMotion: ReduceMotion.Never,
      }),
    );
    return () => {
      cancelAnimation(opacity);
      opacity.set(1);
    };
  }, [reduceMotion, focused, appActive, opacity]);
  return useAnimatedStyle(() => ({ opacity: opacity.get() }));
}
