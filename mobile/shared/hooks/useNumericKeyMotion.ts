import { useCallback, useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '@/shared/constants/designTokens';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from './MotionPreferences';

export function useNumericKeyMotion(disabled: boolean) {
  const { appActive, reduceMotion } = useMotionPreferences();

  const pressed = useSharedValue(0);

  const setPressed = useCallback(
    (down: boolean) => {
      cancelAnimation(pressed);

      const target = down && !disabled && appActive ? 1 : 0;

      pressed.value =
        reduceMotion || !appActive || disabled
          ? target
          : withTiming(target, {
              duration: down ? motion.M04.pressDuration : motion.M04.releaseDuration,
              easing: down ? Easing.linear : Easing.bezier(...motion.M04.easing),
            });
    },
    [pressed, disabled, appActive, reduceMotion],
  );

  useEffect(() => {
    if (!appActive || reduceMotion || disabled) {
      cancelAnimation(pressed);
      pressed.value = 0;
    }

    return () => {
      cancelAnimation(pressed);
      pressed.value = 0;
    };
  }, [appActive, reduceMotion, disabled, pressed]);

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(pressed.value, [0, 1], [colors.white, colors.line]),
  }));

  return { style, setPressed };
}
