import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';
import { getDeviceDateTimeParts } from '@/shared/utils/deviceDateTime';
import { formatDisplayDateKey, formatDisplayMonth } from '@/shared/utils/formatDisplayDate';

export function formatTrendWeekRange(chartDateKeys: readonly string[], locale: AppLocale): string {
  const firstDateKey = chartDateKeys[0];
  const lastDateKey = chartDateKeys[chartDateKeys.length - 1];

  if (!firstDateKey || !lastDateKey) {
    return UNAVAILABLE_NUMERIC_VALUE;
  }

  const separator = locale === APP_LOCALES.JAPANESE ? '〜' : ' — ';

  return `${formatDisplayDateKey(firstDateKey, locale)}${separator}${formatDisplayDateKey(lastDateKey, locale)}`;
}

export function formatTrendMonth(chartDateKeys: readonly string[], locale: AppLocale): string {
  const firstDateKey = chartDateKeys[0];

  return firstDateKey
    ? formatCurrentMonth(new Date(`${firstDateKey}T12:00:00.000Z`), locale, 'UTC')
    : UNAVAILABLE_NUMERIC_VALUE;
}

export function formatCurrentMonth(
  date: Date,
  locale: AppLocale,
  timeZone?: string | null,
): string {
  return formatDisplayMonth(getDeviceDateTimeParts(date, timeZone), locale);
}
