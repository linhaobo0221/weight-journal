import { describe, expect, it } from 'vitest';

import { resolveLanguage } from './language';
import { translations } from './translations';

describe('app language', () => {
  it.each([
    [['zh-Hans-CN'], 'zh-CN'],
    [['zh-TW'], 'zh-CN'],
    [['ja-JP'], 'ja'],
    [['en-US'], 'en'],
    [['fr-FR', 'ja-JP'], 'ja'],
    [['de-DE'], 'en'],
    [[], 'en'],
  ] as const)('resolves supported system locales %j', (tags, expected) => {
    expect(resolveLanguage('system', tags)).toBe(expected);
  });

  it('keeps an explicit choice when the system language changes', () => {
    expect(resolveLanguage('zh-CN', ['ja-JP'])).toBe('zh-CN');
    expect(resolveLanguage('ja', ['en-US'])).toBe('ja');
  });

  it('ships every welcome, language and error message in all three catalogs', () => {
    for (const catalog of Object.values(translations)) {
      expect(Object.keys(catalog)).toEqual(Object.keys(translations['zh-CN']));

      for (const group of ['welcome', 'language', 'common'] as const) {
        expect(Object.keys(catalog[group]).sort()).toEqual(
          Object.keys(translations['zh-CN'][group]).sort(),
        );

        for (const message of Object.values(catalog[group])) {
          expect(message.trim()).not.toBe('');
        }
      }
    }
  });
});
