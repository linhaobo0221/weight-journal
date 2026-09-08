import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { persistLanguagePreference } from '@/features/settings/api/settingsStorage';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import type { LanguagePreferenceCommand } from '@/features/settings/model/languagePreference';
import { refreshNotifications } from '@/features/settings/use-cases/refreshNotifications';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { type LanguagePreference, resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

type SaveState = 'idle' | 'saving' | 'error' | 'conflict';

/** 点击后只发布已提交语言，通知更新失败不能撤销已经生效的界面语言。 */
export function useSettingsLanguageController() {
  const router = useRouter();
  const focused = useIsFocused();

  const { settings, reloadSettings } = useAppSettings();
  const locales = useLocales();
  const { appActive } = useMotionPreferences();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [hasNotificationError, setHasNotificationError] = useState(false);

  const mounted = useRef(true);
  const locked = useRef(false);
  const closing = useRef(false);
  const readRequest = useRef(0);

  const attempt = useRef<LanguagePreferenceCommand | null>(null);

  const active = focused && appActive;
  const busy = saveState === 'saving';
  const languagePreference = settings?.language ?? null;
  const editable = active && settings !== null && !loading && !loadError && saveState === 'idle';

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  usePreventRemove(busy, () => {
    /* 提交与回读期间保留当前页，避免返回后留下结果不明的切换动作。 */
  });

  const refresh = useCallback(async () => {
    if (!active || locked.current || closing.current || attempt.current) {
      return;
    }

    const request = ++readRequest.current;

    setLoading(true);

    try {
      await reloadSettings();

      if (request === readRequest.current && mounted.current) {
        setLoadError(false);
      }
    } catch {
      if (request === readRequest.current && mounted.current) {
        setLoadError(true);
      }
    } finally {
      if (request === readRequest.current && mounted.current) {
        setLoading(false);
      }
    }
  }, [active, reloadSettings]);

  const saveLanguage = useCallback(
    async (command: LanguagePreferenceCommand) => {
      if (!active || locked.current || closing.current) {
        return;
      }

      locked.current = true;
      attempt.current = command;
      setSaveState('saving');
      setHasNotificationError(false);

      let isLanguageConfirmed = false;

      try {
        const result = await persistLanguagePreference(command);

        if (result.kind === 'conflict') {
          if (mounted.current) {
            setSaveState('conflict');
          }

          return;
        }

        // 发布快照就切换文案，系统通知协调不推迟已经确认的界面语言。
        await reloadSettings();

        isLanguageConfirmed = true;
        attempt.current = null;

        const refreshed = await refreshNotifications();

        await reloadSettings();

        if (refreshed?.notification.syncState !== 'synced') {
          throw new Error('UNCONFIRMED_LANGUAGE_NOTIFICATION_SYNC');
        }

        if (mounted.current) {
          setSaveState('idle');
        }
      } catch {
        if (mounted.current) {
          if (isLanguageConfirmed) {
            setHasNotificationError(true);
            setSaveState('idle');
          } else {
            setSaveState('error');
          }
        }
      } finally {
        locked.current = false;
      }
    },
    [active, reloadSettings],
  );

  const chooseLanguage = useCallback(
    (nextLanguage: LanguagePreference) => {
      if (
        !editable ||
        !languagePreference ||
        attempt.current ||
        nextLanguage === languagePreference
      ) {
        return;
      }

      void saveLanguage({
        languagePreference: nextLanguage,
        expectedLanguagePreference: languagePreference,
      });
    },
    [editable, languagePreference, saveLanguage],
  );

  const retrySave = useCallback(() => {
    if (saveState === 'error' && attempt.current) {
      void saveLanguage(attempt.current);
    }
  }, [saveState, saveLanguage]);

  const retryNotifications = useCallback(async () => {
    if (!active || locked.current || closing.current || attempt.current) {
      return;
    }

    locked.current = true;
    setSaveState('saving');

    try {
      // 此入口只重试已保存偏好的派生通知，不重新写入语言。
      const refreshed = await refreshNotifications();

      await reloadSettings();

      if (refreshed?.notification.syncState !== 'synced') {
        throw new Error('UNCONFIRMED_LANGUAGE_NOTIFICATION_SYNC');
      }

      if (mounted.current) {
        setHasNotificationError(false);
      }
    } catch {
      if (mounted.current) {
        setHasNotificationError(true);
      }
    } finally {
      locked.current = false;

      if (mounted.current) {
        setSaveState('idle');
      }
    }
  }, [active, reloadSettings]);

  const reload = useCallback(() => {
    if (!active || locked.current || closing.current) {
      return;
    }

    // 自动聚焦刷新不能丢弃未确认命令，冲突由用户明确重读后再选择。
    attempt.current = null;
    setSaveState('idle');

    void refresh();
  }, [active, refresh]);

  const back = useCallback(() => {
    if (!active || locked.current || closing.current) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.settings);
    }
  }, [active, router]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      readRequest.current += 1;
    };
  }, []);

  useEffect(() => {
    void refresh();

    return () => {
      readRequest.current += 1;
    };
  }, [refresh]);

  useEffect(() => {
    // 前台协调也可恢复通知；以重新读到的成功状态清除本页旧错误。
    if (settings?.notification.syncState === 'synced') {
      setHasNotificationError(false);
    }
  }, [settings?.notification.syncState]);

  return {
    language,
    copy,
    languagePreference,
    active,
    busy,
    editable,
    loading,
    loadError,
    saveError: saveState === 'error',
    conflict: saveState === 'conflict',

    notificationError: hasNotificationError || settings?.notification.syncState === 'error',

    chooseLanguage,
    retrySave,
    retryNotifications,
    reload,
    back,
  };
}
