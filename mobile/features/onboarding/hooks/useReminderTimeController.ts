import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import { useAnimatedProps } from 'react-native-reanimated';
import { runOnUISync } from 'react-native-worklets';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { timeWheel } from '@/features/onboarding/constants/timeWheel';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { useTimeWheel } from '@/features/onboarding/hooks/useTimeWheel';
import { formatTimePart } from '@/features/onboarding/model/reminderTime';
import type { ReminderPeriod } from '@/features/settings';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** 在同一 UI 任务中停止并读取两列；函数及输入均显式传入，保存回调不再定义 worklet。 */
function readReminderTime(stopHour: () => number, stopMinute: () => number): number {
  'worklet';

  return stopHour() * 60 + stopMinute();
}

/** Save is the only action that merges this editor's time into the onboarding draft. */
export function useReminderTimeController(period: ReminderPeriod) {
  const router = useRouter();
  const focused = useIsFocused();
  const { appActive, reduceMotion } = useMotionPreferences();
  const { fontScale } = useWindowDimensions();

  const { draftReminders, setDraftReminder, language, copy } = useOnboardingDraft();

  const closing = useRef(false);

  // The parent scroll handler needs a stable identity for both columns' failure relation.
  const scrollGesture = useMemo(() => Gesture.Native(), []);

  const scale = Math.max(1, Math.min(fontScale, 1.5));
  const initialTime = draftReminders[period].minuteOfDay;

  const wheelOptions = {
    active: focused && appActive,
    reduceMotion,
    rowHeight: timeWheel.rowHeight * scale,
    scrollGesture,
  };

  const hour = useTimeWheel({
    ...wheelOptions,
    initialValue: Math.floor(initialTime / 60),
    count: 24,
  });

  const minute = useTimeWheel({ ...wheelOptions, initialValue: initialTime % 60, count: 60 });

  const { selected: selectedHour, stopOnUI: stopHour } = hour;
  const { selected: selectedMinute, stopOnUI: stopMinute } = minute;

  const displayProps = useAnimatedProps(() => {
    const text = `${formatTimePart(selectedHour.get())}:${formatTimePart(selectedMinute.get())}`;

    return { text, defaultValue: text };
  });

  const back = useCallback(() => {
    if (closing.current) return;

    closing.current = true;

    if (router.canGoBack()) router.back();
    else router.replace(onboardingRoutes.reminder);
  }, [router]);

  const save = useCallback(() => {
    if (closing.current || !focused || !appActive) return;

    // Both native wheels are stopped/read in the same UI task, even during momentum.
    const minuteOfDay =
      Platform.OS === 'web'
        ? readReminderTime(stopHour, stopMinute)
        : runOnUISync(readReminderTime, stopHour, stopMinute);

    setDraftReminder(period, { minuteOfDay });
    back();
  }, [focused, appActive, stopHour, stopMinute, setDraftReminder, period, back]);

  return {
    language,
    copy,
    hour,
    minute,
    scale,
    reduceMotion,
    scrollGesture,
    displayProps,
    save,
    back,
  };
}
