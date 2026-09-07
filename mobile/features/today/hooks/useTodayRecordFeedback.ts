import { useIsFocused } from 'expo-router';
import { useLayoutEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { DayRecords } from '@/features/records';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** M03 only affects newly committed values; the mounted horizon keeps its original M01 lifecycle. */
export function useTodayRecordFeedback(records: DayRecords | null) {
  const focused = useIsFocused();
  const { reduceMotion, appActive } = useMotionPreferences();
  const previous = useRef<DayRecords | null>(null);
  const morning = useSharedValue(1);
  const evening = useSharedValue(1);
  const badge = useSharedValue(1);
  useLayoutEffect(() => {
    const before = previous.current;
    const morningChanged =
      before?.date === records?.date &&
      records?.morning !== null &&
      records?.morning?.mutationId !== before?.morning?.mutationId;
    const eveningChanged =
      before?.date === records?.date &&
      records?.evening !== null &&
      records?.evening?.mutationId !== before?.evening?.mutationId;
    if (records) previous.current = records;
    const animate = !!before && focused && appActive && !reduceMotion;
    const targets = [
      [morning, morningChanged],
      [evening, eveningChanged],
      [badge, morningChanged || eveningChanged],
    ] as const;
    for (const [opacity, changed] of targets) {
      cancelAnimation(opacity);
      opacity.value = animate && changed ? 0 : 1;
      if (animate && changed)
        opacity.value = withTiming(1, {
          duration: motion.M03.duration,
          easing: Easing.bezier(...motion.M03.easing),
        });
    }
    return () => {
      for (const [opacity] of targets) {
        cancelAnimation(opacity);
        opacity.value = 1;
      }
    };
  }, [records, focused, appActive, reduceMotion, morning, evening, badge]);
  const morningStyle = useAnimatedStyle(() => ({ opacity: morning.value }));
  const eveningStyle = useAnimatedStyle(() => ({ opacity: evening.value }));
  const badgeStyle = useAnimatedStyle(() => ({ opacity: badge.value }));
  const morningPointProps = useAnimatedProps(() => ({ opacity: morning.value }));
  const eveningPointProps = useAnimatedProps(() => ({ opacity: evening.value }));
  return { morningStyle, eveningStyle, badgeStyle, morningPointProps, eveningPointProps };
}
