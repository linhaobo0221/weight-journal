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

type TrendTransitionOptions = {
  transition: number;
  pending: boolean;
  active: boolean;
  finish: (id: number) => void;
};

/**
 * M05：周月切换时，让旧、新两套完整内容交叉淡入淡出。
 * 只补间透明度，不在两套坐标、轴刻度或体重值之间插值，避免制造不存在的中间读数。
 * 这是页面内部的周期切换反馈；Tab / 页面导航仍由共通导航负责整页 slide。
 */
export function useTrendTransition({
  transition,
  pending,
  active,
  finish,
}: TrendTransitionOptions) {
  const { reduceMotion, appActive } = useMotionPreferences();

  const progress = useSharedValue(1);

  useLayoutEffect(() => {
    // 新一轮切换先取消上一轮补间，离页、后台或 Reduce Motion 时立即呈现完整终态。
    cancelAnimation(progress);

    if (!pending || !active || !appActive || reduceMotion) {
      progress.value = 1;

      if (pending) {
        finish(transition);
      }
    } else {
      progress.value = 0;

      progress.value = withTiming(
        1,
        { duration: motion.M05.contentDuration, easing: Easing.linear },
        (finished) => {
          // 自然结束才回传 React 清理旧内容；Controller 还会核对 transition 代次。
          if (finished) {
            scheduleOnRN(finish, transition);
          }
        },
      );
    }

    return () => cancelAnimation(progress);
  }, [transition, pending, active, appActive, reduceMotion, finish, progress]);

  return {
    // 新内容逐渐显现，旧内容同步消失；二者使用互补的透明度进度。
    currentStyle: useAnimatedStyle(() => ({ opacity: progress.value })),
    previousStyle: useAnimatedStyle(() => ({ opacity: 1 - progress.value })),
  };
}
