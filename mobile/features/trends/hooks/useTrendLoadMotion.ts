import { useLayoutEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/**
 * M10：从没有完整呈现切换到已有完整呈现时，整体淡入图表和统计。
 * ready 表示呈现已就绪，不等于某次 refresh 的 loading 已结束。
 * 普通刷新、选日和周月切换若一直有内容，不会重复触发首次加载动效。
 */
export function useTrendLoadMotion(ready: boolean, active: boolean) {
  const { reduceMotion, appActive } = useMotionPreferences();

  const wasReady = useRef(ready);

  const opacity = useSharedValue(1);

  useLayoutEffect(() => {
    // 只识别 false → true 的就绪变化；已有内容首次挂载时也不强制重播。
    const completed = ready && !wasReady.current;

    wasReady.current = ready;
    cancelAnimation(opacity);

    if (completed && active && appActive && !reduceMotion) {
      opacity.value = 0;

      opacity.value = withTiming(1, {
        duration: motion.M10.resultDuration,
        easing: Easing.bezier(...motion.M10.easing),
      });
    } else {
      // 后台、离页或 Reduce Motion 均保留可见终态，不能停在透明的半成品画面。
      opacity.value = 1;
    }

    return () => cancelAnimation(opacity);
  }, [ready, active, appActive, reduceMotion, opacity]);

  return useAnimatedStyle(() => ({ opacity: opacity.value }));
}
