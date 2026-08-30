import type { AppLocale } from '@/shared/constants/translations';

export function formatDeviceTime(date: Date, locale: AppLocale, timeZone?: string | null): string {
  const timeZoneOption = timeZone ? { timeZone } : {};

  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      hourCycle: 'h23',
      minute: '2-digit',
      ...timeZoneOption,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      hourCycle: 'h23',
      minute: '2-digit',
    }).format(date);
  }
}
