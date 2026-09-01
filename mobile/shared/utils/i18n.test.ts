import { describe, expect, it } from 'vitest';

import { APP_LOCALES } from '@/shared/constants/translations';

import { resolveAppLocale, translate } from './i18n';

describe('resolveAppLocale', () => {
  it.each(['zh', 'zh-CN', 'zh-Hans', 'ZH_hant'])(
    'routes the Chinese language code %s to Simplified Chinese',
    (languageCode) => {
      expect(resolveAppLocale(languageCode)).toBe(APP_LOCALES.CHINESE);
    },
  );

  it.each(['ja', 'ja-JP'])('routes the Japanese language code %s to Japanese', (languageCode) => {
    expect(resolveAppLocale(languageCode)).toBe(APP_LOCALES.JAPANESE);
  });

  it.each(['en', 'en-US', 'fr-FR', '', null, undefined])(
    'routes %s to the English fallback',
    (languageCode) => {
      expect(resolveAppLocale(languageCode)).toBe(APP_LOCALES.ENGLISH);
    },
  );
});

describe('translate', () => {
  it('provides the localized product name in every supported language', () => {
    expect(translate(APP_LOCALES.ENGLISH, 'initialSetup.brandName')).toBe('Daily Weight');
    expect(translate(APP_LOCALES.CHINESE, 'initialSetup.brandName')).toBe('朝夕体重');
    expect(translate(APP_LOCALES.JAPANESE, 'initialSetup.brandName')).toBe('朝晩体重');
  });
});
