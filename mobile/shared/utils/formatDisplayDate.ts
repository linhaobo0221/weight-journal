import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

import { type CalendarDateParts, type CalendarMonth, parseCalendarDateParts } from './calendarDay';
import { getIntlLocale } from './getIntlLocale';

function formatDateParts({ day, month, year }: CalendarDateParts, locale: AppLocale): string {
  const yearText = String(year).padStart(4, '0');
  const monthText = String(month).padStart(2, '0');
  const dayText = String(day).padStart(2, '0');
  return locale === APP_LOCALES.ENGLISH
    ? `${monthText}/${dayText}/${yearText}`
    : `${yearText}/${monthText}/${dayText}`;
}

/** Calendar identifiers are formatted directly, never shifted through the device time zone. */
export function formatDisplayDateKey(dateKey: string, locale: AppLocale): string {
  const parts = parseCalendarDateParts(dateKey);
  return parts ? formatDateParts(parts, locale) : dateKey;
}

export function formatDisplayMonth({ month, year }: CalendarMonth, locale: AppLocale): string {
  const yearText = String(year).padStart(4, '0');
  const monthText = String(month).padStart(2, '0');
  return locale === APP_LOCALES.ENGLISH ? `${monthText}/${yearText}` : `${yearText}/${monthText}`;
}

/** Timestamps use the requested device zone; only their visible date format changes. */
export function formatDisplayDate(date: Date, locale: AppLocale, timeZone?: string | null): string {
  const parts = new Intl.DateTimeFormat(getIntlLocale(locale), {
    calendar: 'gregory',
    day: 'numeric',
    month: 'numeric',
    numberingSystem: 'latn',
    year: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  }).formatToParts(date);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return formatDateParts(
    { day: getPart('day'), month: getPart('month'), year: getPart('year') },
    locale,
  );
}

export function formatDisplayDateTime(
  date: Date,
  locale: AppLocale,
  timeZone?: string | null,
): string {
  const time = new Intl.DateTimeFormat(getIntlLocale(locale), {
    hour: '2-digit',
    minute: '2-digit',
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
  return `${formatDisplayDate(date, locale, timeZone)} ${time}`;
}
