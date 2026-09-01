import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

type CalendarDateParts = {
  day: number;
  month: number;
  year: number;
};

function getTimeZoneOption(timeZone?: string | null): Pick<Intl.DateTimeFormatOptions, 'timeZone'> {
  return timeZone ? { timeZone } : {};
}

function getCalendarDateParts(date: Date, timeZone?: string | null): CalendarDateParts {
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

function formatMonthDay(date: Date, locale: AppLocale): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

function parseDateKey(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00.000Z`);
}

export function formatTrendWeekRange(chartDateKeys: readonly string[], locale: AppLocale): string {
  const firstDateKey = chartDateKeys[0];
  const lastDateKey = chartDateKeys[chartDateKeys.length - 1];

  if (!firstDateKey || !lastDateKey) {
    return '—';
  }

  const separator = locale === APP_LOCALES.JAPANESE ? '〜' : ' — ';

  return `${formatMonthDay(parseDateKey(firstDateKey), locale)}${separator}${formatMonthDay(parseDateKey(lastDateKey), locale)}`;
}

export function formatTrendMonth(chartDateKeys: readonly string[], locale: AppLocale): string {
  const firstDateKey = chartDateKeys[0];

  return firstDateKey ? formatCurrentMonth(parseDateKey(firstDateKey), locale, 'UTC') : '—';
}

export function formatCurrentWeekRange(
  date: Date,
  locale: AppLocale,
  timeZone?: string | null,
): string {
  const { day, month, year } = getCalendarDateParts(date, timeZone);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  const daysSinceMonday = (calendarDate.getUTCDay() + 6) % 7;
  const startDate = new Date(calendarDate);

  startDate.setUTCDate(calendarDate.getUTCDate() - daysSinceMonday);
  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + 6);

  const separator = locale === APP_LOCALES.JAPANESE ? '〜' : ' — ';

  return `${formatMonthDay(startDate, locale)}${separator}${formatMonthDay(endDate, locale)}`;
}

export function formatCurrentMonth(
  date: Date,
  locale: AppLocale,
  timeZone?: string | null,
): string {
  const createFormatter = (resolvedTimeZone?: string | null) =>
    new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
      ...getTimeZoneOption(resolvedTimeZone),
    });

  try {
    return createFormatter(timeZone).format(date);
  } catch {
    return createFormatter().format(date);
  }
}
