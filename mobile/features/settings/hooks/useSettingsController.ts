import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { type DayRecords, readDayRecords } from '@/features/records';
import { persistReminderEnabled } from '@/features/settings/api/settingsStorage';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import {
  presentSettings,
  settingsNotificationNotice,
} from '@/features/settings/model/settingsPresentation';
import type {
  ReminderEnabledCommand,
  ReminderPeriod,
} from '@/features/settings/model/userSettings';
import { refreshNotifications } from '@/features/settings/use-cases/refreshNotifications';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useLocalDateRefresh } from '@/shared/hooks/useLocalDateRefresh';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { localDateKey } from '@/shared/utils/localDate';

type RecordsSnapshot = { records: DayRecords | null; loading: boolean; error: boolean };

/** 读取有代次边界；开关动作在这里依次完成提交、发布和系统通知协调。 */
export function useSettingsController() {
  const router = useRouter();

  const { settings, reloadSettings } = useAppSettings();
  const locales = useLocales();
  const focused = useIsFocused();
  const { appActive } = useMotionPreferences();

  const [dateKey, setDateKey] = useState(() => localDateKey(new Date()));

  const [snapshot, setSnapshot] = useState<RecordsSnapshot>({
    records: null,
    loading: true,
    error: false,
  });

  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [notificationError, setNotificationError] = useState(false);
  const [systemSettingsError, setSystemSettingsError] = useState(false);

  const readRequest = useRef(0);
  const submitting = useRef(false);
  const mounted = useRef(true);
  const pendingCommand = useRef<ReminderEnabledCommand | null>(null);

  const active = focused && appActive;

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  const presentation = settings
    ? presentSettings({ settings, records: snapshot.records, language, copy })
    : null;

  const notificationNotice = settingsNotificationNotice(settings);

  const notificationMessage = notificationNotice
    ? copy.settings.notifications[notificationNotice]
    : null;

  const refresh = useCallback(async () => {
    if (!active) {
      return;
    }

    const request = ++readRequest.current;

    setSnapshot((current) => ({ ...current, loading: true }));

    try {
      const [records] = await Promise.all([readDayRecords(dateKey), reloadSettings()]);

      if (request === readRequest.current) {
        setSnapshot({ records, loading: false, error: false });
      }
    } catch {
      if (request === readRequest.current) {
        setSnapshot((current) => ({ ...current, loading: false, error: true }));
      }
    }
  }, [active, dateKey, reloadSettings]);

  const saveReminder = useCallback(
    async (command: ReminderEnabledCommand) => {
      if (!active || submitting.current) {
        return;
      }

      submitting.current = true;
      pendingCommand.current = command;
      setBusy(true);

      try {
        await persistReminderEnabled(command);
        await reloadSettings();

        // 先保留已提交偏好，系统安排失败不能让开关回滚或冒充偏好保存失败。
        pendingCommand.current = null;

        if (mounted.current) {
          setSaveError(false);
        }

        try {
          await refreshNotifications();
          await reloadSettings();

          if (mounted.current) {
            setNotificationError(false);
          }
        } catch {
          if (mounted.current) {
            setNotificationError(true);
          }
        }
      } catch {
        if (mounted.current) {
          setSaveError(true);
        }
      } finally {
        submitting.current = false;

        if (mounted.current) {
          setBusy(false);
        }
      }
    },
    [active, reloadSettings],
  );

  const toggleReminder = useCallback(
    (period: ReminderPeriod) => {
      if (!settings || pendingCommand.current) {
        return;
      }

      void saveReminder({ period, enabled: !settings.reminders[period].enabled });
    },
    [settings, saveReminder],
  );

  const retrySave = useCallback(() => {
    if (pendingCommand.current) {
      void saveReminder(pendingCommand.current);
    }
  }, [saveReminder]);

  const editGoal = useCallback(() => {
    if (active && settings && !submitting.current && !pendingCommand.current) {
      router.push(appRoutes.settingsGoal);
    }
  }, [active, settings, router]);

  const editHeight = useCallback(() => {
    if (active && settings && !submitting.current && !pendingCommand.current) {
      router.push(appRoutes.settingsHeight);
    }
  }, [active, settings, router]);

  const editUnit = useCallback(() => {
    if (active && settings && !submitting.current && !pendingCommand.current) {
      router.push(appRoutes.settingsUnit);
    }
  }, [active, settings, router]);

  const editReminderTime = useCallback(
    (period: ReminderPeriod) => {
      if (active && settings && !submitting.current && !pendingCommand.current) {
        router.push({ pathname: appRoutes.settingsReminderTime, params: { period } });
      }
    },
    [active, settings, router],
  );

  const editLanguage = useCallback(() => {
    if (active && settings && !submitting.current && !pendingCommand.current) {
      router.push(appRoutes.settingsLanguage);
    }
  }, [active, settings, router]);

  const openPrivacy = useCallback(() => {
    if (active && settings && !submitting.current && !pendingCommand.current) {
      router.push(appRoutes.dataPrivacy);
    }
  }, [active, settings, router]);

  const retryNotifications = useCallback(async () => {
    if (!active || submitting.current) {
      return;
    }

    submitting.current = true;
    setBusy(true);

    try {
      await refreshNotifications();
      await reloadSettings();

      if (mounted.current) {
        setNotificationError(false);
      }
    } catch {
      if (mounted.current) {
        setNotificationError(true);
      }
    } finally {
      submitting.current = false;

      if (mounted.current) {
        setBusy(false);
      }
    }
  }, [active, reloadSettings]);

  const openSystemSettings = useCallback(async () => {
    if (!active) {
      return;
    }

    try {
      await Linking.openSettings();

      if (mounted.current) {
        setSystemSettingsError(false);
      }
    } catch {
      if (mounted.current) {
        setSystemSettingsError(true);
      }
    }
  }, [active]);

  useLocalDateRefresh(active, setDateKey);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    void refresh();

    return () => {
      readRequest.current += 1;
    };
  }, [refresh]);

  return {
    settings,
    language,
    copy,
    presentation,
    active,
    busy,
    saveError,

    notificationError:
      notificationError ||
      (settings?.notification.syncState === 'error' && notificationNotice !== 'unknown'),

    systemSettingsError,
    notificationNotice,
    notificationMessage,
    loading: snapshot.loading,
    loadError: snapshot.error,
    hasRecordsSnapshot: snapshot.records !== null,
    canToggle: active && !busy && !saveError,
    editGoal,
    editHeight,
    editUnit,
    editReminderTime,
    editLanguage,
    openPrivacy,
    toggleReminder,
    retrySave,
    retryNotifications,
    openSystemSettings,
    refresh,
  };
}
