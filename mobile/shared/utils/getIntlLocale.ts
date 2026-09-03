import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

/** Android's Intl locale lookup needs the script to reliably resolve Simplified Chinese. */
export function getIntlLocale(locale: AppLocale): string {
  return locale === APP_LOCALES.CHINESE ? 'zh-Hans-CN' : locale;
}
