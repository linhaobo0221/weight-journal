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
  type BackupMockProgress,
  backupCreationSteps,
  backupMockStepDurationMs,
} from '@/features/settings/model/backupCreationPreview';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** 连续填充属于本次获批演示；切换动态偏好时仍按同一个阶段时钟接续。 */
export function useBackupProgressMotion(progress: BackupMockProgress) {
  const { reduceMotion } = useMotionPreferences();

  const ratio = useSharedValue(0);

  useLayoutEffect(() => {
    cancelAnimation(ratio);

    const running = progress.startedAtMs !== null;
    const elapsedMs = progress.startedAtMs === null ? 0 : performance.now() - progress.startedAtMs;
    const remainingMs = Math.max(0, progress.remainingMs - elapsedMs);
    const completedRatio = progress.completedSteps / backupCreationSteps.length;

    if (reduceMotion || progress.completedSteps === backupCreationSteps.length) {
      ratio.value = completedRatio;
    } else {
      const stageRatio = (1 - remainingMs / backupMockStepDurationMs) / backupCreationSteps.length;

      ratio.value = completedRatio + stageRatio;

      if (running) {
        ratio.value = withTiming((progress.completedSteps + 1) / backupCreationSteps.length, {
          duration: remainingMs,
          easing: Easing.linear,
        });
      }
    }

    return () => cancelAnimation(ratio);
  }, [progress, reduceMotion, ratio]);

  return useAnimatedStyle<ViewStyle>(() => ({ width: `${ratio.value * 100}%` }));
}
