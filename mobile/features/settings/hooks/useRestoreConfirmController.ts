import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useState } from 'react';
import { useRestorePageController } from '@/features/settings/hooks/useRestorePageController';
import { appRoutes } from '@/shared/constants/routes';

export function useRestoreConfirmController() {
  const controller = useRestorePageController();

  const { active, flow, navigation, router, open, selectAgain } = controller;

  const [summary] = useState(flow.state.summary);

  usePreventRemove(active && flow.state.phase === 'verified', ({ data }) => {
    if (flow.session.state.phase !== 'verified' || flow.session.returnToPassword()) {
      navigation.dispatch(data.action);
    }
  });

  const back = useCallback(() => {
    if (active && flow.session.returnToPassword()) {
      router.back();
    }
  }, [active, flow.session, router]);

  const restore = useCallback(() => {
    if (active && flow.session.queue()) {
      open(appRoutes.restoreProcessing);
    }
  }, [active, flow.session, open]);

  useEffect(() => {
    if (active && !flow.state.summary) {
      selectAgain();
    } else if (active && flow.state.phase === 'queued') {
      open(appRoutes.restoreProcessing);
    }
  }, [active, flow.state.summary, flow.state.phase, selectAgain, open]);

  return { ...controller, summary, back, restore };
}
