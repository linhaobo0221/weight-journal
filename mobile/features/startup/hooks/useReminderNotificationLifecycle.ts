import { useCalendars, useLocales } from 'expo-localization';
import { usePathname, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import { getRecordingDateKey } from '@/infra/app-data/recordingDay';
import { type ReminderNotificationOpen, reminderService } from '@/infra/reminders/reminderService';
import { routes } from '@/shared/constants/routes';

/** Keeps OS schedules aligned and routes validated reminder taps into today's entry flow. */
export function useReminderNotificationLifecycle(enabled: boolean): void {
  const pathname = usePathname();
  const router = useRouter();
  const [primaryCalendar] = useCalendars();
  const [primaryLocale] = useLocales();
  const systemLanguageCode = primaryLocale?.languageCode ?? null;
  const timeZone = primaryCalendar?.timeZone ?? null;
  const pathnameRef = useRef(pathname);
  const pendingNotificationOpenRef = useRef<ReminderNotificationOpen | null>(null);
  pathnameRef.current = pathname;

  useEffect(() => {
    reminderService.initialize();
  }, []);

  const openReminder = useCallback(
    async ({ period }: ReminderNotificationOpen) => {
      const settings = await appDataRepository.loadSettings();

      if (!settings.onboardingCompleted) {
        return;
      }

      const recordingDateKey = getRecordingDateKey(new Date(), timeZone);
      router.push(
        period === 'morning'
          ? routes.morningWeight(recordingDateKey)
          : routes.eveningWeight(recordingDateKey),
      );
    },
    [router, timeZone],
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    const reconcile = async () => {
      if (active) {
        await reminderService.reconcile(systemLanguageCode);
      }
    };

    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void reconcile().catch(() => undefined);
      }
    });

    void reconcile().catch(() => undefined);

    return () => {
      active = false;
      appStateSubscription.remove();
    };
  }, [enabled, systemLanguageCode]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;
    const dispatchNotificationOpen = (notificationOpen: ReminderNotificationOpen) => {
      if (!active) {
        return;
      }

      if (pathnameRef.current === '/') {
        pendingNotificationOpenRef.current = notificationOpen;
        return;
      }

      void openReminder(notificationOpen).catch(() => undefined);
    };
    const initialNotificationOpen = reminderService.consumeInitialNotificationOpen();

    if (initialNotificationOpen) {
      dispatchNotificationOpen(initialNotificationOpen);
    }

    const unsubscribeFromNotificationOpen =
      reminderService.subscribeToNotificationOpen(dispatchNotificationOpen);

    return () => {
      active = false;
      unsubscribeFromNotificationOpen();
    };
  }, [enabled, openReminder]);

  useEffect(() => {
    if (!enabled || pathname === '/') {
      return;
    }

    const pendingNotificationOpen = pendingNotificationOpenRef.current;

    if (!pendingNotificationOpen) {
      return;
    }

    pendingNotificationOpenRef.current = null;
    void openReminder(pendingNotificationOpen).catch(() => undefined);
  }, [enabled, openReminder, pathname]);
}
