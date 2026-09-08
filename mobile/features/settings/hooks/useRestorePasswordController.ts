import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useState } from 'react';
import { useRestorePageController } from '@/features/settings/hooks/useRestorePageController';
import { appRoutes } from '@/shared/constants/routes';

export function useRestorePasswordController() {
  const controller = useRestorePageController();

  const { active, flow, open, selectAgain, navigation } = controller;

  const [password, setPassword] = useState('');
  const [imageUri] = useState(flow.state.imageUri);

  const busy = flow.state.phase === 'verifying';

  usePreventRemove(true, ({ data }) => {
    if (flow.session.state.phase === 'verifying') {
      return;
    }

    if (flow.session.state.phase !== 'complete') {
      flow.session.reset();
    }

    navigation.dispatch(data.action);
  });

  useEffect(() => {
    if (!active) {
      return;
    }

    if (flow.state.phase === 'verified') {
      open(appRoutes.restoreConfirm);
    } else if (flow.state.phase === 'invalid') {
      open(appRoutes.restoreInvalid);
    } else if (flow.state.phase === 'idle') {
      selectAgain();
    }
  }, [active, flow.state.phase, open, selectAgain]);

  const change = useCallback(
    (value: string) => {
      if (active && !busy) {
        setPassword(value);
      }
    },
    [active, busy],
  );

  const verify = useCallback(() => {
    if (active && !busy && password.length > 0) {
      void flow.session.verify(password);
    }
  }, [active, busy, flow.session, password]);

  return {
    ...controller,
    password,
    imageUri,
    change,
    verify,
    busy,
    invalid: flow.state.failure === 'password',
  };
}
