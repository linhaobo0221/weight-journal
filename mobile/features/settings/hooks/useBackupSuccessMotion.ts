import { useLayoutEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** 保存成功后的结果卡按 M08 淡入；整页仍沿用 Native Stack slide。 */
export function useBackupSuccessMotion(active: boolean) {
  const { reduceMotion } = useMotionPreferences();

  const opacity = useSharedValue(0);

  useLayoutEffect(() => {
    cancelAnimation(opacity);

    if (reduceMotion || !active) {
      opacity.value = 1;
    } else {
      opacity.value = withTiming(1, { duration: 180, easing: Easing.bezier(...motion.M08.easing) });
    }

    return () => cancelAnimation(opacity);
  }, [active, reduceMotion, opacity]);

  return useAnimatedStyle(() => ({ opacity: opacity.value }));
}
