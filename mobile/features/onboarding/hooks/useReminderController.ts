import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, type TextInput } from 'react-native';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { parseReminderTime } from '@/features/onboarding/model/reminderTime';
import type { ReminderPeriod } from '@/features/settings';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { formatLocalTime } from '@/shared/utils/localTime';

export function useReminderController() {
  const { language, copy, draftReminders, setDraftReminder } = useOnboardingDraft();
  const [editing, setEditing] = useState<ReminderPeriod | null>(null);
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('');
  const [invalid, setInvalid] = useState(false);
  const hourRef = useRef<TextInput>(null);
  const minuteRef = useRef<TextInput>(null);
  const focused = useIsFocused();
  const { appActive } = useMotionPreferences();

  const finishInput = (): boolean => {
    if (!editing) return true;
    const value = parseReminderTime(hour, minute);
    if (value === null) {
      setInvalid(true);
      return false;
    }
    setDraftReminder(editing, { minuteOfDay: value });
    setEditing(null);
    setInvalid(false);
    Keyboard.dismiss();
    return true;
  };

  const beginInput = (period: ReminderPeriod) => {
    if (editing === period) {
      hourRef.current?.focus();
      return;
    }
    if (!finishInput()) return;
    const [hh, mm] = formatLocalTime(draftReminders[period].minuteOfDay).split(':');
    setHour(hh);
    setMinute(mm);
    setEditing(period);
    setInvalid(false);
  };

  useEffect(() => {
    if (editing) hourRef.current?.focus();
  }, [editing]);
  useEffect(() => {
    if (!focused || !appActive) Keyboard.dismiss();
  }, [focused, appActive]);

  return {
    language,
    copy,
    reminders: draftReminders,
    editing,
    hour,
    minute,
    hourRef,
    minuteRef,
    error: invalid ? copy.reminder.invalidTime : null,
    changeHour: (value: string) => {
      setHour(value);
      setInvalid(false);
    },
    changeMinute: (value: string) => {
      setMinute(value);
      setInvalid(false);
    },
    beginInput,
    finishInput,
    toggle: (period: ReminderPeriod) => {
      setDraftReminder(period, { enabled: !draftReminders[period].enabled });
    },
  };
}
