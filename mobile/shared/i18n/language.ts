export const languagePreferences = ['system', 'zh-CN', 'ja', 'en'] as const;

export type LanguagePreference = (typeof languagePreferences)[number];

export type AppLanguage = Exclude<LanguagePreference, 'system'>;

/** 使用系统语言列表中第一个受支持语言，均不支持时使用英文。 */
export function resolveLanguage(
  preference: LanguagePreference,
  languageTags: readonly string[],
): AppLanguage {
  if (preference !== 'system') {
    return preference;
  }

  for (const tag of languageTags) {
    const code = tag.toLowerCase().split(/[-_]/)[0];

    if (code === 'zh') {
      return 'zh-CN';
    }

    if (code === 'ja' || code === 'en') {
      return code;
    }
  }

  return 'en';
}
