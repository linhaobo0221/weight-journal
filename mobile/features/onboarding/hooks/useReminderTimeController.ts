import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import type { ReminderPeriod } from '@/features/settings';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useTimePicker } from '@/shared/hooks/useTimePicker';

/** 只有保存动作才将本页临时时间合并到引导草稿。 */
export function useReminderTimeController(period: ReminderPeriod) {
  const router = useRouter();
  const focused = useIsFocused();
  const { appActive } = useMotionPreferences();

  const { draftReminders, setDraftReminder, language, copy } = useOnboardingDraft();

  const closing = useRef(false);

  const picker = useTimePicker({
    initialMinuteOfDay: draftReminders[period].minuteOfDay,
    active: focused && appActive,
  });

  const { stop } = picker;

  const back = useCallback(() => {
    if (closing.current) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(onboardingRoutes.reminder);
    }
  }, [router]);

  const save = useCallback(() => {
    if (closing.current || !focused || !appActive) {
      return;
    }

    // 两列滚轮在同一个 UI 任务内停止并读取，惯性滚动期间保存也保持一致。
    const minuteOfDay = stop();

    setDraftReminder(period, { minuteOfDay });
    back();
  }, [focused, appActive, stop, setDraftReminder, period, back]);

  return {
    language,
    copy,
    ...picker,
    save,
    back,
  };
}
