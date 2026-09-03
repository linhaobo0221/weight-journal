import type { CalendarDateParts } from './calendarDay';

type DeviceDateTimeParts = CalendarDateParts & { hour: number; minute: number };

/** Fall back to the device zone only when the supplied zone cannot construct a formatter. */
export function createDeviceDateFormatter(
  locale: string,
  options: Intl.DateTimeFormatOptions,
  timeZone?: string | null,
): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat(locale, { ...options, ...(timeZone ? { timeZone } : {}) });
  } catch {
    return new Intl.DateTimeFormat(locale, options);
  }
}

export function getDeviceDateTimeParts(date: Date, timeZone?: string | null): DeviceDateTimeParts {
  const parts = createDeviceDateFormatter(
    'en-US',
    {
      day: 'numeric',
      hour: 'numeric',
      hourCycle: 'h23',
      minute: 'numeric',
      month: 'numeric',
      year: 'numeric',
    },
    timeZone,
  ).formatToParts(date);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    day: getPart('day'),
    hour: getPart('hour'),
    minute: getPart('minute'),
    month: getPart('month'),
    year: getPart('year'),
  };
}
