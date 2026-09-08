import { useLayoutEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { BackupStepStatus } from '@/features/settings/model/backupCreationPreview';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

function getStatusOpacities(status: BackupStepStatus): Readonly<Record<BackupStepStatus, number>> {
  return {
    pending: status === 'pending' ? 1 : 0,
    processing: status === 'processing' ? 1 : 0,
    complete: status === 'complete' ? 1 : 0,
  };
}

/** 三种完整文案在原位交叉淡入，前后台切换不重播已经完成的状态。 */
export function useBackupStepMotion(status: BackupStepStatus, active: boolean) {
  const { reduceMotion } = useMotionPreferences();

  const previous = useRef(status);

  const opacities = useSharedValue(getStatusOpacities(status));

  useLayoutEffect(() => {
    cancelAnimation(opacities);

    const changed = status !== previous.current;
    const destination = getStatusOpacities(status);

    previous.current = status;

    opacities.value =
      changed && active && !reduceMotion
        ? withTiming(destination, { duration: motion.M10.stageDuration, easing: Easing.linear })
        : destination;

    return () => cancelAnimation(opacities);
  }, [status, active, reduceMotion, opacities]);

  const pending = useAnimatedStyle(() => ({ opacity: opacities.value.pending }));
  const processing = useAnimatedStyle(() => ({ opacity: opacities.value.processing }));
  const complete = useAnimatedStyle(() => ({ opacity: opacities.value.complete }));

  return { pending, processing, complete };
}
