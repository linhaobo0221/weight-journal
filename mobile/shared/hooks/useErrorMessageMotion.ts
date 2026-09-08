import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from './MotionPreferences';

/** 退出动效完成前保留错误文案，迟到的动画回调不能关闭更新的错误。 */
export function useErrorMessageMotion(message: string | null, active: boolean) {
  const { reduceMotion, appActive } = useMotionPreferences();

  const [displayMessage, setDisplayMessage] = useState(message);

  const opacity = useSharedValue(0);

  const generation = useRef(0);

  const clear = useCallback((version: number) => {
    if (generation.current === version) {
      setDisplayMessage(null);
    }
  }, []);

  useLayoutEffect(() => {
    const version = ++generation.current;

    cancelAnimation(opacity);

    if (message) {
      setDisplayMessage(message);
    }

    if (!active || !appActive || reduceMotion) {
      opacity.value = message ? 1 : 0;

      if (!message) {
        setDisplayMessage(null);
      }
    } else {
      opacity.value = withTiming(
        message ? 1 : 0,
        {
          duration: message ? motion.M08.errorDuration : motion.M08.clearDuration,
          easing: Easing.bezier(...motion.M08.easing),
        },
        (finished) => {
          if (finished && !message) {
            scheduleOnRN(clear, version);
          }
        },
      );
    }

    return () => {
      generation.current += 1;
      cancelAnimation(opacity);
    };
  }, [message, active, appActive, reduceMotion, opacity, clear]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return { displayMessage, style };
}
