import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import type { ReminderPeriod } from '@/features/settings';

export function useReminderController() {
  const router = useRouter();
  const { language, copy, draftReminders, setDraftReminder } = useOnboardingDraft();

  const editTime = useCallback(
    (period: ReminderPeriod) => {
      router.navigate({ pathname: onboardingRoutes.reminderTime, params: { period } });
    },
    [router],
  );

  const toggle = useCallback(
    (period: ReminderPeriod) => {
      setDraftReminder(period, { enabled: !draftReminders[period].enabled });
    },
    [draftReminders, setDraftReminder],
  );

  return {
    language,
    copy,
    reminders: draftReminders,

    editTime,
    toggle,
  };
}
