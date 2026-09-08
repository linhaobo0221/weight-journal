import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect } from 'react';
import { useRestorePageController } from '@/features/settings/hooks/useRestorePageController';
import { isRestoreCommitLocked } from '@/features/settings/model/restoreBackup';
import { appRoutes } from '@/shared/constants/routes';

export function useRestoreProcessingController() {
  const controller = useRestorePageController();

  const { active, focused, flow, navigation, router, openSuccess, selectAgain } = controller;
  const locked = isRestoreCommitLocked(flow.state.phase);

  usePreventRemove(flow.state.phase !== 'complete', ({ data }) => {
    if (flow.session.cancelProcessing()) {
      navigation.dispatch(data.action);
    }
  });

  useEffect(() => {
    if (focused) {
      void flow.session.start();
    }
  }, [focused, flow.session]);

  useEffect(() => {
    if (!active) {
      return;
    }

    if (flow.state.phase === 'complete') {
      openSuccess();
    } else if (flow.state.phase === 'idle') {
      selectAgain();
    }
  }, [active, flow.state.phase, openSuccess, selectAgain]);

  const back = useCallback(() => {
    if (active && flow.state.failure === 'refresh') {
      controller.finish(appRoutes.dataPrivacy);

      return;
    }

    if (active && flow.session.cancelProcessing()) {
      router.dismissTo(appRoutes.restoreConfirm);
    }
  }, [active, flow.state.failure, flow.session, router, controller.finish]);

  const retry = useCallback(() => {
    if (!active) {
      return;
    }

    if (flow.state.failure === 'refresh') {
      void flow.session.retryCompletion();
    } else {
      back();
    }
  }, [active, flow.state.failure, flow.session, back]);

  return { ...controller, back, retry, locked };
}
