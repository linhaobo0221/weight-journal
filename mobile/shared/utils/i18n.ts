import { I18n } from 'i18n-js';

import {
  APP_LOCALES,
  type AppLocale,
  DEFAULT_APP_LOCALE,
  type TranslationKey,
  translations,
} from '@/shared/constants/translations';

const i18n = new I18n(translations);

i18n.defaultLocale = DEFAULT_APP_LOCALE;
i18n.enableFallback = true;
i18n.missingBehavior = 'error';

export function resolveAppLocale(languageCode: string | null | undefined): AppLocale {
  const baseLanguageCode = languageCode?.trim().toLowerCase().split(/[-_]/u)[0];

  if (baseLanguageCode === 'zh') {
    return APP_LOCALES.CHINESE;
  }

  if (baseLanguageCode === APP_LOCALES.JAPANESE) {
    return APP_LOCALES.JAPANESE;
  }

  return DEFAULT_APP_LOCALE;
}

export type TranslationOptions = Record<string, number | string>;

export function translate(
  locale: AppLocale,
  key: TranslationKey,
  options: TranslationOptions = {},
): string {
  return i18n.t<string>(key, { ...options, locale });
}
