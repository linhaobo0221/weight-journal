import { useIsFocused } from 'expo-router';
import { useCallback, useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { reminderToggle } from '@/features/onboarding/constants/reminderToggle';
import { colors } from '@/shared/constants/designTokens';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

export function useReminderToggle(value: boolean) {
  const focused = useIsFocused();
  const { appActive, reduceMotion } = useMotionPreferences();

  const animated = focused && appActive && !reduceMotion;

  const progress = useSharedValue(value ? 1 : 0);
  const pressed = useSharedValue(0);

  const setPressed = useCallback(
    (down: boolean) => {
      const destination = down ? 1 : 0;

      pressed.set(
        animated ? withTiming(destination, { duration: reminderToggle.pressDuration }) : 0,
      );
    },
    [pressed, animated],
  );

  useEffect(() => {
    cancelAnimation(progress);

    const destination = value ? 1 : 0;

    progress.set(
      animated
        ? withTiming(destination, {
            duration: reminderToggle.duration,
            easing: Easing.bezier(...reminderToggle.easing),
          })
        : destination,
    );

    if (!animated) {
      cancelAnimation(pressed);
      pressed.set(0);
    }

    return () => {
      cancelAnimation(progress);
      cancelAnimation(pressed);
    };
  }, [value, animated, progress, pressed]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.get(), [0, 1], [colors.line, colors.action]),
  }));

  const thumbStyle = useAnimatedStyle(() => {
    const stretch = pressed.get() * reminderToggle.pressStretch;

    return {
      width: reminderToggle.thumb + stretch,

      transform: [
        { translateX: reminderToggle.inset + progress.get() * (reminderToggle.travel - stretch) },
      ],
    };
  });

  return { trackStyle, thumbStyle, setPressed };
}
