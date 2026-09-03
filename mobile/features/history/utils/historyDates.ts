import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';
import {
  CalendarDay,
  type CalendarMonth,
  createCalendarDateKey,
  parseCalendarDateParts,
} from '@/shared/utils/calendarDay';
import { getDeviceDateTimeParts } from '@/shared/utils/deviceDateTime';
import { getIntlLocale } from '@/shared/utils/getIntlLocale';

export type { CalendarMonth } from '@/shared/utils/calendarDay';

export type HistoryDateParts = CalendarMonth & {
  day: number;
};

export function getHistoryDateParts(date: Date, timeZone?: string | null): HistoryDateParts {
  const { day, month, year } = getDeviceDateTimeParts(date, timeZone);
  return { day, month, year };
}

export function createHistoryDateKey(parts: HistoryDateParts): string {
  return createCalendarDateKey(parts);
}

export function parseHistoryDateKey(dateKey: string): HistoryDateParts | null {
  return parseCalendarDateParts(dateKey);
}

export function getDaysInCalendarMonth({ month, year }: CalendarMonth): number {
  return CalendarDay.fromParts({ day: 1, month, year }).daysInMonth;
}

export function getCalendarMonthDateKeysAscending(month: CalendarMonth): readonly string[] {
  const dayCount = getDaysInCalendarMonth(month);

  return Array.from({ length: dayCount }, (_, index) =>
    createHistoryDateKey({ day: index + 1, month: month.month, year: month.year }),
  );
}

export function getCalendarMonthCells(month: CalendarMonth): readonly (number | null)[] {
  const leadingEmptyCount = CalendarDay.fromParts({ ...month, day: 1 }).weekday;
  const dayCount = getDaysInCalendarMonth(month);

  return Array.from({ length: 42 }, (_, index) => {
    const day = index - leadingEmptyCount + 1;
    return day >= 1 && day <= dayCount ? day : null;
  });
}

export function shiftCalendarMonth(month: CalendarMonth, offset: number): CalendarMonth {
  const shiftedDate = CalendarDay.fromParts({ ...month, day: 1 }).monthAtOffset(offset);

  return {
    month: shiftedDate.month,
    year: shiftedDate.year,
  };
}

export function isDateKeyInCalendarMonth(dateKey: string, month: CalendarMonth): boolean {
  const parts = parseHistoryDateKey(dateKey);
  return parts?.month === month.month && parts.year === month.year;
}

export function getPreviousHistoryDateKey(dateKey: string): string | null {
  const parts = parseHistoryDateKey(dateKey);

  return parts ? CalendarDay.fromParts(parts).shiftDays(-1).key : null;
}

function createCalendarDate(dateKey: string): Date | null {
  const parts = parseHistoryDateKey(dateKey);
  return parts ? CalendarDay.fromParts(parts).toDate() : null;
}

export function formatHistoryMonth(month: CalendarMonth, locale: AppLocale): string {
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  }).format(CalendarDay.fromParts({ ...month, day: 1 }).toDate());
}

export function formatHistoryDatePrimary(dateKey: string, locale: AppLocale): string {
  const date = createCalendarDate(dateKey);

  if (!date) {
    return dateKey;
  }

  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(date);
}

export function formatHistoryDateWeekday(dateKey: string, locale: AppLocale): string {
  const date = createCalendarDate(dateKey);

  if (!date) {
    return '';
  }

  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    timeZone: 'UTC',
    weekday: 'long',
  }).format(date);
}

export function formatHistoryListDate(dateKey: string, locale: AppLocale): string {
  const date = createCalendarDate(dateKey);

  if (!date) {
    return dateKey;
  }

  const monthDay = formatHistoryDatePrimary(dateKey, locale);
  const weekday = new Intl.DateTimeFormat(getIntlLocale(locale), {
    timeZone: 'UTC',
    weekday: 'short',
  }).format(date);

  if (locale === APP_LOCALES.JAPANESE) {
    return `${monthDay}(${weekday})`;
  }

  return locale === APP_LOCALES.CHINESE ? `${monthDay}${weekday}` : `${monthDay} (${weekday})`;
}

export function formatHistoryDetailTitle(dateKey: string, locale: AppLocale): string {
  const dateLabel = formatHistoryDatePrimary(dateKey, locale);

  if (locale === APP_LOCALES.JAPANESE) {
    return `${dateLabel}の記録`;
  }

  return locale === APP_LOCALES.CHINESE ? `${dateLabel}记录` : `${dateLabel} Entries`;
}

export function getHistoryWeekdayLabels(locale: AppLocale): readonly string[] {
  if (locale === APP_LOCALES.JAPANESE) {
    return ['日', '月', '火', '水', '木', '金', '土'];
  }

  return locale === APP_LOCALES.CHINESE
    ? ['日', '一', '二', '三', '四', '五', '六']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
}
