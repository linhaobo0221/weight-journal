import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  type BackupMockProgress,
  backupCreationSteps,
  backupMockStepDurationMs,
} from '@/features/settings/model/backupCreationPreview';
import { runBackupMockStep } from '@/features/settings/use-cases/simulateBackupCreation';

/** 每步累计两秒前台时间；后台暂停，返回取消，完成数只由模拟方法推进。 */
export function useBackupMockProgress(active: boolean) {
  const [completedSteps, setCompletedSteps] = useState(0);
  const [cancelled, setCancelled] = useState(false);

  const [progress, setProgress] = useState<BackupMockProgress>({
    completedSteps: 0,
    remainingMs: backupMockStepDurationMs,
    startedAtMs: null,
  });

  const remainingMs = useRef(backupMockStepDurationMs);
  const currentTask = useRef<AbortController | null>(null);

  const running = active && !cancelled;

  const cancel = useCallback(() => {
    currentTask.current?.abort();
    setCancelled(true);
  }, []);

  useLayoutEffect(() => {
    const step = backupCreationSteps[completedSteps];

    if (!running || !step) {
      setProgress({ completedSteps, remainingMs: remainingMs.current, startedAtMs: null });

      return;
    }

    const controller = new AbortController();
    const startedAtMs = performance.now();
    const durationMs = remainingMs.current;
    let completed = false;

    currentTask.current = controller;
    setProgress({ completedSteps, remainingMs: durationMs, startedAtMs });

    void runBackupMockStep({ step, remainingMs: durationMs, signal: controller.signal }).then(
      (finished) => {
        if (!finished || controller.signal.aborted || AppState.currentState !== 'active') {
          return;
        }

        completed = true;
        remainingMs.current = backupMockStepDurationMs;
        setCompletedSteps(completedSteps + 1);
      },
    );

    return () => {
      if (!completed) {
        remainingMs.current = Math.max(0, durationMs - (performance.now() - startedAtMs));
      }

      controller.abort();

      if (currentTask.current === controller) {
        currentTask.current = null;
      }
    };
  }, [running, completedSteps]);

  return { progress, cancel };
}
