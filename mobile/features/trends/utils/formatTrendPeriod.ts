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

function formatMonthDay(date: Date): string {
  return `${date.getUTCMonth() + 1}月${date.getUTCDate()}日`;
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
  const endDate = new Date(calendarDate);

  startDate.setUTCDate(calendarDate.getUTCDate() - daysSinceMonday);
  endDate.setUTCDate(startDate.getUTCDate() + 6);

  const separator = locale === APP_LOCALES.JAPANESE ? '〜' : ' — ';

  return `${formatMonthDay(startDate)}${separator}${formatMonthDay(endDate)}`;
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
