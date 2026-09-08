import { useIsFocused } from 'expo-router';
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

/** M02 只渐显当前引导步骤；动效中断时立即呈现终态。 */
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
