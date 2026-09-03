import { I18n } from 'i18n-js';
import type { AppLanguagePreference } from '@/infra/app-data/appDataTypes';
import { resolveAppLanguage } from '@/infra/app-data/profileSettings';

import {
  type AppLocale,
  DEFAULT_APP_LOCALE,
  type TranslationKey,
  translations,
} from '@/shared/constants/translations';

const i18n = new I18n(translations);

i18n.defaultLocale = DEFAULT_APP_LOCALE;
i18n.enableFallback = true;
i18n.missingBehavior = 'error';

export function resolveAppLocale(
  languageCode: string | null | undefined,
  preference: AppLanguagePreference = 'system',
): AppLocale {
  return resolveAppLanguage(languageCode, preference);
}

export type TranslationOptions = Record<string, number | string>;

export function translate(
  locale: AppLocale,
  key: TranslationKey,
  options: TranslationOptions = {},
): string {
  return i18n.t<string>(key, { ...options, locale });
}
