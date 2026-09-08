import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { persistReminderTime, readSettings } from '@/features/settings/api/settingsStorage';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import type { ReminderTimeCommand } from '@/features/settings/model/reminderTime';
import type { ReminderPeriod, UserSettings } from '@/features/settings/model/userSettings';
import { refreshNotifications } from '@/features/settings/use-cases/refreshNotifications';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useTimePicker } from '@/shared/hooks/useTimePicker';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

type SaveState = 'idle' | 'saving' | 'error' | 'conflict' | 'notification-error' | 'saved';

/** 单项时间保存有独立会话，不能复用引导草稿或提前发布未提交的选择。 */
export function useSettingsReminderTimeController(period: ReminderPeriod) {
  const router = useRouter();
  const focused = useIsFocused();

  const { settings, reloadSettings } = useAppSettings();
  const locales = useLocales();
  const { appActive } = useMotionPreferences();

  const [source, setSource] = useState<Readonly<UserSettings> | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');

  const mounted = useRef(true);
  const locked = useRef(false);
  const closing = useRef(false);

  const sourceRequest = useRef(0);
  const attempt = useRef<ReminderTimeCommand | null>(null);

  const active = focused && appActive;
  const busy = saveState === 'saving' || saveState === 'saved';
  const editable = active && source !== null && !loading && saveState === 'idle';

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  const picker = useTimePicker({
    initialMinuteOfDay: settings?.reminders[period].minuteOfDay ?? 0,
    active: editable,
  });

  const { stop, reset } = picker;

  usePreventRemove(saveState === 'saving', () => {
    /* 保存与回读尚未确认时保留页面；通知协调也不能留下重复的返回动作。 */
  });

  const loadSession = useCallback(async () => {
    if (locked.current || closing.current) {
      return;
    }

    const request = ++sourceRequest.current;

    setLoading(true);

    try {
      const saved = await readSettings();

      if (!saved) {
        throw new Error('MISSING_SAVED_SETTINGS');
      }

      if (request === sourceRequest.current && mounted.current) {
        // 只有首次读取或用户明确重读才替换会话，前台权限更新不重置正在选择的时间。
        reset(saved.reminders[period].minuteOfDay);
        attempt.current = null;
        setSource(saved);
        setSaveState('idle');
        setLoadError(false);
      }
    } catch {
      if (request === sourceRequest.current && mounted.current) {
        setLoadError(true);
      }
    } finally {
      if (request === sourceRequest.current && mounted.current) {
        setLoading(false);
      }
    }
  }, [period, reset]);

  const back = useCallback(() => {
    if (locked.current || closing.current || !active) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.settings);
    }
  }, [active, router]);

  const save = useCallback(async () => {
    if (
      locked.current ||
      closing.current ||
      !active ||
      !source ||
      loading ||
      saveState === 'conflict' ||
      saveState === 'saved'
    ) {
      return;
    }

    const minuteOfDay = stop();

    const command: ReminderTimeCommand = attempt.current ?? {
      period,
      minuteOfDay,
      expectedMinuteOfDay: source.reminders[period].minuteOfDay,
    };

    let isTimeConfirmed = saveState === 'notification-error';

    attempt.current = command;
    locked.current = true;
    setSaveState('saving');

    try {
      if (!isTimeConfirmed) {
        const result = await persistReminderTime(command);

        if (result.kind === 'conflict') {
          if (mounted.current) {
            setSaveState('conflict');
          }

          return;
        }

        await reloadSettings();
        isTimeConfirmed = true;
      }

      // 系统安排从已提交设置派生；失败后重试此阶段，不回滚或重写时间。
      const refreshed = await refreshNotifications();

      await reloadSettings();

      if (refreshed?.notification.syncState !== 'synced') {
        throw new Error('UNCONFIRMED_REMINDER_SYNC');
      }

      if (mounted.current) {
        setSaveState('saved');
      }
    } catch {
      if (mounted.current) {
        setSaveState(isTimeConfirmed ? 'notification-error' : 'error');
      }
    } finally {
      locked.current = false;
    }
  }, [active, source, loading, saveState, period, stop, reloadSettings]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      sourceRequest.current += 1;
    };
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    // 先解除移除保护；若已切换 Tab / 后台，则等回到当前前台页再 slide 返回。
    if (saveState === 'saved' && active) {
      back();
    }
  }, [saveState, active, back]);

  return {
    language,
    copy,
    picker,

    active,
    busy,
    loading,
    loadError,

    ready: source !== null,
    saveError: saveState === 'error',
    conflict: saveState === 'conflict',
    notificationError: saveState === 'notification-error',

    canSave:
      active && source !== null && !loading && (saveState === 'idle' || saveState === 'error'),

    loadSession,
    back,
    save,
  };
}
