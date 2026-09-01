import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

export type CalendarMonth = {
  month: number;
  year: number;
};

export type HistoryDateParts = CalendarMonth & {
  day: number;
};

function getTimeZoneOption(timeZone?: string | null): Pick<Intl.DateTimeFormatOptions, 'timeZone'> {
  return timeZone ? { timeZone } : {};
}

export function getHistoryDateParts(date: Date, timeZone?: string | null): HistoryDateParts {
  const createFormatter = (resolvedTimeZone?: string | null) =>
    new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      ...getTimeZoneOption(resolvedTimeZone),
    });

  let formatter: Intl.DateTimeFormat;

  try {
    formatter = createFormatter(timeZone);
  } catch {
    formatter = createFormatter();
  }

  const parts = formatter.formatToParts(date);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    day: getPart('day'),
    month: getPart('month'),
    year: getPart('year'),
  };
}

export function createHistoryDateKey({ day, month, year }: HistoryDateParts): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseHistoryDateKey(dateKey: string): HistoryDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(dateKey);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > getDaysInCalendarMonth({ month, year })
  ) {
    return null;
  }

  return { day, month, year };
}

export function getDaysInCalendarMonth({ month, year }: CalendarMonth): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getCalendarMonthDateKeysDescending(month: CalendarMonth): readonly string[] {
  const dayCount = getDaysInCalendarMonth(month);

  return Array.from({ length: dayCount }, (_, index) =>
    createHistoryDateKey({ day: dayCount - index, month: month.month, year: month.year }),
  );
}

export function getCalendarMonthCells(month: CalendarMonth): readonly (number | null)[] {
  const leadingEmptyCount = new Date(Date.UTC(month.year, month.month - 1, 1)).getUTCDay();
  const dayCount = getDaysInCalendarMonth(month);

  return Array.from({ length: 42 }, (_, index) => {
    const day = index - leadingEmptyCount + 1;
    return day >= 1 && day <= dayCount ? day : null;
  });
}

export function shiftCalendarMonth(month: CalendarMonth, offset: number): CalendarMonth {
  const shiftedDate = new Date(Date.UTC(month.year, month.month - 1 + offset, 1));

  return {
    month: shiftedDate.getUTCMonth() + 1,
    year: shiftedDate.getUTCFullYear(),
  };
}

export function isDateKeyInCalendarMonth(dateKey: string, month: CalendarMonth): boolean {
  const parts = parseHistoryDateKey(dateKey);
  return parts?.month === month.month && parts.year === month.year;
}

export function getPreviousHistoryDateKey(dateKey: string): string | null {
  const parts = parseHistoryDateKey(dateKey);

  if (!parts) {
    return null;
  }

  const previousDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day - 1, 12));

  return createHistoryDateKey({
    day: previousDate.getUTCDate(),
    month: previousDate.getUTCMonth() + 1,
    year: previousDate.getUTCFullYear(),
  });
}

function createCalendarDate(dateKey: string): Date | null {
  const parts = parseHistoryDateKey(dateKey);
  return parts ? new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12)) : null;
}

export function formatHistoryMonth(month: CalendarMonth, locale: AppLocale): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  }).format(new Date(Date.UTC(month.year, month.month - 1, 1, 12)));
}

export function formatHistoryDatePrimary(dateKey: string, locale: AppLocale): string {
  const date = createCalendarDate(dateKey);

  if (!date) {
    return dateKey;
  }

  return new Intl.DateTimeFormat(locale, {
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

  return new Intl.DateTimeFormat(locale, {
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
  const weekday = new Intl.DateTimeFormat(locale, {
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
