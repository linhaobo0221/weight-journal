import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';
import { getIntlLocale } from '@/shared/utils/getIntlLocale';

export function formatTodayDate(date: Date, locale: AppLocale, timeZone?: string | null): string {
  const timeZoneOption = timeZone ? { timeZone } : {};
  const monthAndDay = new Intl.DateTimeFormat(getIntlLocale(locale), {
    day: 'numeric',
    month: 'long',
    ...timeZoneOption,
  }).format(date);
  const weekday = new Intl.DateTimeFormat(getIntlLocale(locale), {
    weekday: 'long',
    ...timeZoneOption,
  }).format(date);
  const separator = locale === APP_LOCALES.JAPANESE ? '・' : ' · ';

  return `${monthAndDay}${separator}${weekday}`;
}
