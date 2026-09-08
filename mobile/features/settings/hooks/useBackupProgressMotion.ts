import { useLayoutEffect } from 'react';
import type { ViewStyle } from 'react-native';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  type BackupProgress,
  backupCreationSteps,
} from '@/features/settings/model/backupCreationPreview';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** 只呈现实际完成比例，等待较长任务时不能越过对应阶段。 */
export function useBackupProgressMotion(progress: BackupProgress) {
  const { reduceMotion, appActive } = useMotionPreferences();

  const ratio = useSharedValue(0);

  useLayoutEffect(() => {
    cancelAnimation(ratio);

    const completedRatio = progress.completedSteps / backupCreationSteps.length;

    if (reduceMotion || !appActive) {
      ratio.value = completedRatio;
    } else {
      ratio.value = withTiming(completedRatio, { duration: 140, easing: Easing.linear });
    }

    return () => cancelAnimation(ratio);
  }, [progress.completedSteps, reduceMotion, appActive, ratio]);

  return useAnimatedStyle<ViewStyle>(() => ({ width: `${ratio.value * 100}%` }));
}
