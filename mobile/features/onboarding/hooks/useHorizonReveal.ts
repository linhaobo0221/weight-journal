import { useIsFocused } from 'expo-router/react-navigation';
import { useEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { getHorizonPath } from '@/features/onboarding/model/horizonPath';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** M01 plays once for this welcome route; focus loss/background/reduced motion settle it permanently. */
export function useHorizonReveal() {
  const focused = useIsFocused();
  const { reduceMotion, appActive } = useMotionPreferences();
  const played = useRef(false);
  const phase = useSharedValue(0);
  const sun = useSharedValue(reduceMotion ? 1 : 0);
  const moon = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    const settle = () => {
      cancelAnimation(phase);
      cancelAnimation(sun);
      cancelAnimation(moon);
      phase.set(3);
      sun.set(1);
      moon.set(1);
    };
    if (played.current || reduceMotion || !focused || !appActive) {
      if (reduceMotion || played.current) {
        played.current = true;
        settle();
      }
      return;
    }
    played.current = true;
    const easing = Easing.bezier(...motion.M01.curveEasing);
    // Decorative fade easing is unspecified in Figma; use linear without adding extra motion.
    const reveal = {
      duration: motion.M01.sunDuration,
      easing: Easing.linear,
      reduceMotion: ReduceMotion.Never,
    };
    sun.set(withTiming(1, reveal));
    moon.set(
      withDelay(
        motion.M01.moonDelay,
        withTiming(1, { ...reveal, duration: motion.M01.moonDuration }),
        ReduceMotion.Never,
      ),
    );
    phase.set(
      withSequence(
        ReduceMotion.Never,
        ...motion.M01.segmentDurations.map((duration, index) =>
          withTiming(index + 1, { duration, easing, reduceMotion: ReduceMotion.Never }),
        ),
      ),
    );
    return settle;
  }, [appActive, focused, moon, phase, reduceMotion, sun]);

  const pathProps = useAnimatedProps(() => ({ d: getHorizonPath(phase.get()) }));
  const sunStyle = useAnimatedStyle(() => ({ opacity: sun.get() }));
  const moonStyle = useAnimatedStyle(() => ({ opacity: moon.get() }));
  return { pathProps, sunStyle, moonStyle };
}
