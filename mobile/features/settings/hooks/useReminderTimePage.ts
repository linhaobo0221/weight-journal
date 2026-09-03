import { useCallback, useState } from 'react';
import type { AppReminderPeriod, AppSettings } from '@/infra/app-data/appDataTypes';
import { getReminderTime } from '@/infra/app-data/reminderPreferences';
import { formatReminderTime, parseReminderTime } from '@/infra/app-data/reminderTime';
import {
  type ReminderNotificationLocale,
  reminderService,
} from '@/infra/reminders/reminderService';
import { routes } from '@/shared/constants/routes';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useBackNavigation } from '@/shared/hooks/useBackNavigation';
import { useNotificationPermissionFeedback } from '@/shared/hooks/useNotificationPermissionFeedback';

export function useReminderTimePage(
  period: AppReminderPeriod,
  settings: AppSettings,
  locale: ReminderNotificationLocale,
) {
  const { run } = useAsyncOperation();
  const { showPermissionUnavailable, showSchedulingError } =
    useNotificationPermissionFeedback(locale);
  const initialReminderTime = getReminderTime(settings, period);
  const initialTime = parseReminderTime(initialReminderTime);
  const [hour, setHour] = useState(initialTime.hour);
  const [minute, setMinute] = useState(initialTime.minute);
  const reminderTime = formatReminderTime({ hour, minute });

  const navigateBack = useBackNavigation(routes.settings);

  const handleSavePress = useCallback(async () => {
    await run('saving', () => reminderService.saveReminderTime({ locale, period, reminderTime }), {
      lockOnSuccess: true,
      onSuccess: (result) => {
        showPermissionUnavailable(result.permissionState);
        navigateBack();
      },
      onError: showSchedulingError,
    });
  }, [
    locale,
    navigateBack,
    period,
    reminderTime,
    run,
    showPermissionUnavailable,
    showSchedulingError,
  ]);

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
