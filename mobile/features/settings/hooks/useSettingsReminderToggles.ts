import { useCallback, useEffect, useRef, useState } from 'react';

import type { AppReminderPeriod, AppSettings } from '@/infra/app-data/appDataTypes';
import {
  type ReminderNotificationLocale,
  reminderService,
} from '@/infra/reminders/reminderService';
import { useNotificationPermissionFeedback } from '@/shared/hooks/useNotificationPermissionFeedback';

type ReminderOverride = Record<AppReminderPeriod, boolean | null>;
type ReminderPendingState = Record<AppReminderPeriod, boolean>;

const EMPTY_OVERRIDE: ReminderOverride = {
  evening: null,
  morning: null,
};

const EMPTY_PENDING_STATE: ReminderPendingState = {
  evening: false,
  morning: false,
};

function getPersistedEnabled(settings: AppSettings, period: AppReminderPeriod): boolean {
  return period === 'morning' ? settings.morningReminderEnabled : settings.eveningReminderEnabled;
}

/** Coordinates A11 reminder switches without exposing SQLite or notification APIs to the page. */
export function useSettingsReminderToggles(
  settings: AppSettings | null,
  locale: ReminderNotificationLocale,
) {
  const { showPermissionUnavailable, showSchedulingError } = useNotificationPermissionFeedback();
  const [override, setOverride] = useState<ReminderOverride>(EMPTY_OVERRIDE);
  const [pending, setPending] = useState<ReminderPendingState>(EMPTY_PENDING_STATE);
  const mountedRef = useRef(true);
  const pendingRef = useRef<ReminderPendingState>(EMPTY_PENDING_STATE);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!settings) {
      return;
    }

    setOverride((current) => {
      let changed = false;
      const next = { ...current };

      for (const period of ['morning', 'evening'] as const) {
        if (
          !pendingRef.current[period] &&
          current[period] !== null &&
          current[period] === getPersistedEnabled(settings, period)
        ) {
          next[period] = null;
          changed = true;
        }
      }

      return changed ? next : current;
    });
  }, [settings]);

  const updateReminderEnabled = useCallback(
    async (period: AppReminderPeriod, enabled: boolean) => {
      const currentSettings = settingsRef.current;

      if (!currentSettings || pendingRef.current[period]) {
        return;
      }

      pendingRef.current = { ...pendingRef.current, [period]: true };
      setPending(pendingRef.current);
      setOverride((current) => ({ ...current, [period]: enabled }));

      try {
        const result = await reminderService.setReminderEnabled({
          enabled,
          locale,
          period,
        });

        if (!mountedRef.current) {
          return;
        }

        setOverride((current) => ({ ...current, [period]: result.enabled }));
        showPermissionUnavailable(result.permissionState);
      } catch {
        if (!mountedRef.current) {
          return;
        }

        setOverride((current) => ({ ...current, [period]: null }));
        showSchedulingError();
      } finally {
        if (mountedRef.current) {
          pendingRef.current = { ...pendingRef.current, [period]: false };
          setPending(pendingRef.current);
        }
      }
    },
    [locale, showPermissionUnavailable, showSchedulingError],
  );

  const morningReminderEnabled = override.morning ?? settings?.morningReminderEnabled ?? false;
  const eveningReminderEnabled = override.evening ?? settings?.eveningReminderEnabled ?? false;

  return {
    eveningReminderEnabled,
    eveningReminderPending: pending.evening,
    morningReminderEnabled,
    morningReminderPending: pending.morning,
    setEveningReminderEnabled: (enabled: boolean) => {
      void updateReminderEnabled('evening', enabled);
    },
    setMorningReminderEnabled: (enabled: boolean) => {
      void updateReminderEnabled('morning', enabled);
    },
  };
}
