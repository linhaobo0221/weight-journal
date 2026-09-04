import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';
import { formatDisplayDate } from '@/shared/utils/formatDisplayDate';
import { getIntlLocale } from '@/shared/utils/getIntlLocale';

export function formatTodayDate(date: Date, locale: AppLocale, timeZone?: string | null): string {
  const timeZoneOption = timeZone ? { timeZone } : {};
  const dateLabel = formatDisplayDate(date, locale, timeZone);
  const weekday = new Intl.DateTimeFormat(getIntlLocale(locale), {
    weekday: 'long',
    ...timeZoneOption,
  }).format(date);
  const separator = locale === APP_LOCALES.JAPANESE ? '・' : ' · ';

  return `${dateLabel}${separator}${weekday}`;
}
