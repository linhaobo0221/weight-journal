import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

export function formatTodayDate(date: Date, locale: AppLocale): string {
  const monthAndDay = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
  }).format(date);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date);
  const separator = locale === APP_LOCALES.JAPANESE ? '・' : ' · ';

  return `${monthAndDay}${separator}${weekday}`;
}
