import { useCallback, useEffect } from 'react';
import { useBackupPageController } from '@/features/settings/hooks/useBackupPageController';
import { appRoutes } from '@/shared/constants/routes';

export function useBackupSuccessController() {
  const controller = useBackupPageController();

  const { active, flow, finish, restart } = controller;

  const back = useCallback(() => finish(appRoutes.dataPrivacy), [finish]);
  const home = useCallback(() => finish(appRoutes.today), [finish]);

  useEffect(() => {
    if (active && flow.state.phase !== 'saved') {
      restart();
    }
  }, [active, flow.state.phase, restart]);

  return { ...controller, back, home };
}
