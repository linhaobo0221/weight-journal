import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';
import { formatDisplayDate } from '@/shared/utils/formatDisplayDate';

export function formatTodayCompletionDate(
  date: Date,
  locale: AppLocale,
  completionStatus: string,
  timeZone?: string | null,
): string {
  const dateLabel = formatDisplayDate(date, locale, timeZone);
  const separator = locale === APP_LOCALES.JAPANESE ? '・' : ' · ';

  return `${dateLabel}${separator}${completionStatus}`;
}
