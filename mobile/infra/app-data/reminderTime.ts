import type { AppReminderPeriod } from './appDataTypes';

export const DEFAULT_REMINDER_TIMES: Record<AppReminderPeriod, string> = {
  evening: '21:30',
  morning: '07:00',
};

const REMINDER_TIME_PATTERN = /^(?<hour>[01]\d|2[0-3]):(?<minute>[0-5]\d)$/u;

export type ReminderTimeParts = {
  hour: number;
  minute: number;
};

export function isReminderTime(value: unknown): value is string {
  return typeof value === 'string' && REMINDER_TIME_PATTERN.test(value);
}

export function formatReminderTime({ hour, minute }: ReminderTimeParts): string {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('Invalid reminder hour');
  }

  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    throw new Error('Invalid reminder minute');
  }

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function parseReminderTime(reminderTime: string): ReminderTimeParts {
  const match = REMINDER_TIME_PATTERN.exec(reminderTime);

  if (!match?.groups) {
    throw new Error('Invalid reminder time');
  }

  return {
    hour: Number(match.groups.hour),
    minute: Number(match.groups.minute),
  };
}

export function normalizeReminderTime(reminderTime: string): string {
  return formatReminderTime(parseReminderTime(reminderTime.trim()));
}
