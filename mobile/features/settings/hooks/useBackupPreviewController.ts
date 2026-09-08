import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { useBackupImageRenderer } from '@/features/settings/hooks/useBackupImageRenderer';
import { useBackupPageController } from '@/features/settings/hooks/useBackupPageController';

export function useBackupPreviewController() {
  const controller = useBackupPageController();
  const renderer = useBackupImageRenderer();

  const { active, openSuccess, restart } = controller;
  const { state, save } = controller.flow;
  const { render } = renderer;

  const [settingsOpenFailed, setSettingsOpenFailed] = useState(false);

  const mounted = useRef(true);

  const busy = state.phase === 'saving';

  usePreventRemove(busy, () => {
    /* 相册提交期间保留同一次操作，避免返回后重复保存或丢失成功结果。 */
  });

  const saveImage = useCallback(() => {
    if (active) {
      setSettingsOpenFailed(false);
      save(render);
    }
  }, [active, save, render]);

  const openSettings = useCallback(() => {
    if (active && !busy) {
      setSettingsOpenFailed(false);

      void Linking.openSettings().catch(() => {
        if (mounted.current) {
          setSettingsOpenFailed(true);
        }
      });
    }
  }, [active, busy]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!active) {
      return;
    }

    if (state.phase === 'saved') {
      openSuccess();
    } else if (state.phase === 'idle') {
      restart();
    }
  }, [active, state.phase, openSuccess, restart]);

  return { ...controller, renderer, busy, saveImage, openSettings, settingsOpenFailed };
}
