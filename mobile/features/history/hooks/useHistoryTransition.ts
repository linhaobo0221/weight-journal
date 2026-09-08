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

type HistoryTransitionOptions = {
  id: number;
  kind: 'month' | 'mode' | 'refresh';
  direction: -1 | 0 | 1;
  pending: boolean;
  active: boolean;
  finish: (id: number) => void;
};

/** 整个月份快照同步移动，切换列表 / 日历时只交叉淡入淡出。 */
export function useHistoryTransition({
  id,
  kind,
  direction,
  pending,
  active,
  finish,
}: HistoryTransitionOptions) {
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
    kind === 'month' && active && !reduceMotion ? direction * motion.M06.monthOffset : 0;

  return {
    current: useAnimatedStyle(() => ({
      opacity: progress.value,
      transform: [{ translateX: (1 - progress.value) * offset }],
    })),

    previous: useAnimatedStyle(() => ({
      opacity: 1 - progress.value,
      transform: [{ translateX: -progress.value * offset }],
    })),
  };
}
