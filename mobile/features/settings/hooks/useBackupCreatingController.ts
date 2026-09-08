import { useEffect } from 'react';
import { useBackupPageController } from '@/features/settings/hooks/useBackupPageController';

export function useBackupCreatingController() {
  const controller = useBackupPageController();

  const { active, focused, openPreview, restart } = controller;
  const { state, start, cancelCreation } = controller.flow;

  useEffect(() => {
    if (focused) {
      start();
    } else {
      cancelCreation();
    }
  }, [focused, start, cancelCreation]);

  useEffect(() => {
    if (!active) {
      return;
    }

    if (state.phase === 'ready') {
      openPreview();
    } else if (state.phase === 'idle') {
      restart();
    }
  }, [active, state.phase, openPreview, restart]);

  return controller;
}
