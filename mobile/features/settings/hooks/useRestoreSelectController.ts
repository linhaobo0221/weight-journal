import { useCallback, useEffect } from 'react';
import { useRestorePageController } from '@/features/settings/hooks/useRestorePageController';
import { appRoutes } from '@/shared/constants/routes';

export function useRestoreSelectController() {
  const controller = useRestorePageController();

  const { active, flow, open, finish } = controller;

  const back = useCallback(() => finish(appRoutes.dataPrivacy), [finish]);

  useEffect(() => {
    if (!active) {
      return;
    }

    if (flow.state.phase === 'selected') {
      open(appRoutes.restorePassword);
    } else if (flow.state.phase === 'invalid') {
      open(appRoutes.restoreInvalid);
    }
  }, [active, flow.state.phase, open]);

  const choose = useCallback(() => {
    if (active) {
      void flow.session.select();
    }
  }, [active, flow.session]);

  return { ...controller, back, choose, busy: flow.state.phase === 'selecting' };
}
