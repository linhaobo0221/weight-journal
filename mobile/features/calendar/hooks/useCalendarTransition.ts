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

type CalendarTransitionOptions = {
  id: number;
  kind: 'month' | 'period';
  direction: -1 | 0 | 1;
  pending: boolean;
  active: boolean;
  finish: (id: number) => void;
};

/** M06 仅移动网格，月份标题和统计值与它同步交叉淡入淡出。 */
export function useCalendarTransition({
  id,
  kind,
  direction,
  pending,
  active,
  finish,
}: CalendarTransitionOptions) {
  const { reduceMotion } = useMotionPreferences();

  const progress = useSharedValue(1);

  useLayoutEffect(() => {
    cancelAnimation(progress);

    if (!pending || !active || reduceMotion) {
      progress.value = 1;

      if (pending) {
        finish(id);
      }
    } else {
      progress.value = 0;

      progress.value = withTiming(
        1,
        {
          duration: kind === 'month' ? motion.M06.monthDuration : motion.M06.periodDuration,
          easing: Easing.bezier(...motion.M06.easing),
        },
        (finished) => {
          if (finished) {
            scheduleOnRN(finish, id);
          }
        },
      );
    }

    return () => cancelAnimation(progress);
  }, [id, kind, pending, active, reduceMotion, finish, progress]);

  const offset =
    kind === 'month' && !reduceMotion && active ? direction * motion.M06.monthOffset : 0;

  return {
    current: useAnimatedStyle(() => ({ opacity: progress.value })),
    previous: useAnimatedStyle(() => ({ opacity: 1 - progress.value })),

    currentGrid: useAnimatedStyle(() => ({
      transform: [{ translateX: (1 - progress.value) * offset }],
    })),

    previousGrid: useAnimatedStyle(() => ({
      transform: [{ translateX: -progress.value * offset }],
    })),
  };
}
