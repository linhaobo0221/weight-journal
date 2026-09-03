import type { AppLocale } from '@/shared/constants/translations';
import { createDeviceDateFormatter } from '@/shared/utils/deviceDateTime';
import { getIntlLocale } from '@/shared/utils/getIntlLocale';

export function formatDeviceTime(date: Date, locale: AppLocale, timeZone?: string | null): string {
  return createDeviceDateFormatter(
    getIntlLocale(locale),
    {
      hour: '2-digit',
      hourCycle: 'h23',
      minute: '2-digit',
    },
    timeZone,
  ).format(date);
}
