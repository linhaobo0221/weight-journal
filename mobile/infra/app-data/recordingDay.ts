import { CalendarDay, createCalendarDateKey } from '@/shared/utils/calendarDay';
import { getDeviceDateTimeParts } from '@/shared/utils/deviceDateTime';

import { parseReminderTime } from './reminderTime';

type RecordingDayStart = { hour: number; minute: number; totalMinutes: number };

export function parseRecordingDayStartTime(value?: string): RecordingDayStart {
  try {
    const { hour, minute } = parseReminderTime(value?.trim() ?? '');
    return { hour, minute, totalMinutes: hour * 60 + minute };
  } catch {
    return { hour: 0, minute: 0, totalMinutes: 0 };
  }
}

export const recordingDayStart = parseRecordingDayStartTime(
  process.env.EXPO_PUBLIC_RECORDING_DAY_START_TIME ?? '00:00',
);

export function isRecordingDateKey(value: string): boolean {
  return CalendarDay.parse(value) !== null;
}

export function getPreviousRecordingDateKey(dateKey: string): string | null {
  return CalendarDay.parse(dateKey)?.shiftDays(-1).key ?? null;
}

export function getRecordingDateKey(
  date: Date,
  timeZone?: string | null,
  dayStart: RecordingDayStart = recordingDayStart,
): string {
  const parts = getDeviceDateTimeParts(date, timeZone);
  const localMinutes = parts.hour * 60 + parts.minute;
  // A non-midnight value simulates the next local midnight; it does not shift production days.
  return dayStart.totalMinutes === 0 || localMinutes < dayStart.totalMinutes
    ? createCalendarDateKey(parts)
    : CalendarDay.fromParts(parts).shiftDays(1).key;
}

export function getMillisecondsUntilNextMinute(date: Date): number {
  return 60_000 - (date.getSeconds() * 1_000 + date.getMilliseconds()) + 25;
}
