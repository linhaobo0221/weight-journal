import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppReminderPeriod } from '@/infra/app-data/appDataTypes';
import { formatReminderTime, parseReminderTime } from '@/infra/app-data/reminderTime';
import { routes } from '@/shared/constants/routes';

export function useReminderTimePage(period: AppReminderPeriod, initialReminderTime: string) {
  const router = useRouter();
  const isSaving = useRef(false);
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
      await appDataRepository.saveReminderTime(period, reminderTime);
      navigateBack();
    } catch (error: unknown) {
      isSaving.current = false;
      throw error;
    }
  }, [navigateBack, period, reminderTime]);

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
