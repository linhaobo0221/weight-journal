import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

export function formatWeightRecordLabel(
  label: string,
  timeLabel: string,
  locale: AppLocale,
): string {
  return locale === APP_LOCALES.JAPANESE ? `${label}（${timeLabel}）` : `${label} (${timeLabel})`;
}
