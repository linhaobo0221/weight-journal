import { useLocales } from 'expo-localization';
import { useCallback } from 'react';

import { getLocalizedFontFamilies, type LocalizedFontFamilies } from '@/shared/constants/theme';
import type { AppLocale, TranslationKey } from '@/shared/constants/translations';
import { resolveAppLocale, type TranslationOptions, translate } from '@/shared/utils/i18n';

export type Translate = (key: TranslationKey, options?: TranslationOptions) => string;

type AppTranslation = {
  locale: AppLocale;
  fonts: LocalizedFontFamilies;
  systemLanguageCode: string | null;
  t: Translate;
};

export function useAppTranslation(): AppTranslation {
  const [primaryLocale] = useLocales();
  const locale = resolveAppLocale(primaryLocale.languageCode);
  const t = useCallback(
    (key: TranslationKey, options?: TranslationOptions) => translate(locale, key, options),
    [locale],
  );

  return {
    locale,
    fonts: getLocalizedFontFamilies(locale),
    systemLanguageCode: primaryLocale?.languageCode ?? null,
    t,
  };
}
