import { describe, expect, it } from 'vitest';

import { APP_LOCALES } from '@/shared/constants/translations';
import { resolveAppLocale, translate } from './i18n';

describe('resolveAppLocale', () => {
  it.each(['zh-CN', 'ja', 'en', 'fr-FR'])(
    'honors all manual choices on a %s system',
    (systemLanguage) => {
      expect(resolveAppLocale(systemLanguage, 'en')).toBe('en');
      expect(resolveAppLocale(systemLanguage, 'ja')).toBe('ja');
      expect(resolveAppLocale(systemLanguage, 'zh-CN')).toBe('zh-CN');
      expect(resolveAppLocale(systemLanguage, 'system')).toBe(resolveAppLocale(systemLanguage));
    },
  );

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
  it.each([
    ['zh-CN', '推测 BMI 21.4'],
    ['ja', '推定 BMI 21.4'],
    ['en', 'Estimated BMI 21.4'],
  ] as const)('labels the estimate explicitly in %s', (locale, label) => {
    expect(translate(locale, 'estimatedBmi.value', { value: '21.4' })).toBe(label);
    expect(translate(locale, 'estimatedBmi.unavailable')).not.toContain('0.0');
  });
  it('provides the localized product name in every supported language', () => {
    expect(translate(APP_LOCALES.ENGLISH, 'initialSetup.brandName')).toBe('Daily Weight');
    expect(translate(APP_LOCALES.CHINESE, 'initialSetup.brandName')).toBe('朝夕体重');
    expect(translate(APP_LOCALES.JAPANESE, 'initialSetup.brandName')).toBe('朝晩体重');
  });

  it('uses natural English and Japanese copy for critical restore and trend messages', () => {
    expect(translate(APP_LOCALES.ENGLISH, 'dataPrivacy.restoreBody')).toBe(
      'Choose the original PNG and enter the passphrase you used when creating it. This will restore your entries and settings.',
    );
    expect(translate(APP_LOCALES.ENGLISH, 'restoreBackup.restoreFailed')).toContain(
      'Your existing data remains unchanged.',
    );
    expect(translate(APP_LOCALES.JAPANESE, 'trends.weeklyComparisonPrefix')).toBe(
      '前週の同じ期間と比較',
    );
    expect(translate(APP_LOCALES.JAPANESE, 'restoreBackup.restoreFailed')).toContain(
      '現在のデータは変更されていません。',
    );
  });
});
