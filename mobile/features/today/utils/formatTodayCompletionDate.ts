import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

export function formatTodayCompletionDate(
  date: Date,
  locale: AppLocale,
  completionStatus: string,
  timeZone?: string | null,
): string {
  const timeZoneOption = timeZone ? { timeZone } : {};
  const monthAndDay = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    ...timeZoneOption,
  }).format(date);
  const separator = locale === APP_LOCALES.JAPANESE ? '・' : ' · ';

  return `${monthAndDay}${separator}${completionStatus}`;
}
