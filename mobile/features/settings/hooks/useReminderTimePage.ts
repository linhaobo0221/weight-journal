import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import type { AppReminderPeriod, AppSettings } from '@/infra/app-data/appDataTypes';
import { formatReminderTime, parseReminderTime } from '@/infra/app-data/reminderTime';
import {
  type ReminderNotificationLocale,
  reminderService,
} from '@/infra/reminders/reminderService';
import { routes } from '@/shared/constants/routes';
import { useNotificationPermissionFeedback } from '@/shared/hooks/useNotificationPermissionFeedback';

export function useReminderTimePage(
  period: AppReminderPeriod,
  settings: AppSettings,
  locale: ReminderNotificationLocale,
) {
  const router = useRouter();
  const { showPermissionUnavailable, showSchedulingError } = useNotificationPermissionFeedback();
  const isSaving = useRef(false);
  const initialReminderTime =
    period === 'morning' ? settings.morningReminderTime : settings.eveningReminderTime;
  const initialTime = parseReminderTime(initialReminderTime);
  const [hour, setHour] = useState(initialTime.hour);
  const [minute, setMinute] = useState(initialTime.minute);
  const reminderTime = formatReminderTime({ hour, minute });

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.settings);
  }, [router]);

  const handleSavePress = useCallback(async () => {
    if (isSaving.current) {
      return;
    }

    isSaving.current = true;

    try {
      const result = await reminderService.saveReminderTime({
        locale,
        period,
        reminderTime,
      });
      showPermissionUnavailable(result.permissionState);
      navigateBack();
    } catch {
      isSaving.current = false;
      showSchedulingError();
    }
  }, [locale, navigateBack, period, reminderTime, showPermissionUnavailable, showSchedulingError]);

  return {
    handleBackPress: navigateBack,
    handleSavePress,
    hour,
    minute,
    reminderTime,
    setHour,
    setMinute,
  };
}
