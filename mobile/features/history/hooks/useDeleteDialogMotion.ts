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
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

export function useDeleteDialogMotion(open: boolean, active: boolean, onClosed: () => void) {
  const { reduceMotion } = useMotionPreferences();

  const [visible, setVisible] = useState(open);

  const held = useRef(open);
  const generation = useRef(0);

  const overlay = useSharedValue(0);
  const dialog = useSharedValue(0);

  const close = useCallback(
    (version: number) => {
      if (generation.current !== version || !held.current) {
        return;
      }

      held.current = false;
      setVisible(false);
      onClosed();
    },
    [onClosed],
  );

  useLayoutEffect(() => {
    const version = ++generation.current;

    cancelAnimation(overlay);
    cancelAnimation(dialog);

    if (open) {
      held.current = true;
      setVisible(true);
    }

    if (!active || reduceMotion) {
      overlay.value = open ? 1 : 0;
      dialog.value = open ? 1 : 0;

      if (!open) {
        close(version);
      }
    } else {
      const easing = open
        ? Easing.bezier(...motion.M09.easing)
        : Easing.bezier(...motion.M09.exitEasing);

      overlay.value = withTiming(open ? 1 : 0, {
        duration: open ? motion.M09.overlayDuration : motion.M09.exitDuration,
        easing,
      });

      dialog.value = withTiming(
        open ? 1 : 0,
        { duration: open ? motion.M09.dialogDuration : motion.M09.exitDuration, easing },
        (finished) => {
          if (finished && !open) {
            scheduleOnRN(close, version);
          }
        },
      );
    }

    return () => {
      generation.current += 1;
      cancelAnimation(overlay);
      cancelAnimation(dialog);
    };
  }, [open, active, reduceMotion, close, overlay, dialog]);

  return {
    visible: open || visible,
    overlayStyle: useAnimatedStyle(() => ({ opacity: overlay.value * 0.38 })),

    dialogStyle: useAnimatedStyle(() => ({
      opacity: dialog.value,
      transform: [{ scale: 0.98 + 0.02 * dialog.value }],
    })),
  };
}
