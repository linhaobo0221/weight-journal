import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';
import { createDeviceDateFormatter } from '@/shared/utils/deviceDateTime';
import { getIntlLocale } from '@/shared/utils/getIntlLocale';

function formatMonthDay(date: Date, locale: AppLocale): string {
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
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
    return UNAVAILABLE_NUMERIC_VALUE;
  }

  const separator = locale === APP_LOCALES.JAPANESE ? '〜' : ' — ';

  return `${formatMonthDay(parseDateKey(firstDateKey), locale)}${separator}${formatMonthDay(parseDateKey(lastDateKey), locale)}`;
}

export function formatTrendMonth(chartDateKeys: readonly string[], locale: AppLocale): string {
  const firstDateKey = chartDateKeys[0];

  return firstDateKey
    ? formatCurrentMonth(parseDateKey(firstDateKey), locale, 'UTC')
    : UNAVAILABLE_NUMERIC_VALUE;
}

export function formatCurrentMonth(
  date: Date,
  locale: AppLocale,
  timeZone?: string | null,
): string {
  return createDeviceDateFormatter(
    getIntlLocale(locale),
    {
      month: 'long',
      year: 'numeric',
    },
    timeZone,
  ).format(date);
}
