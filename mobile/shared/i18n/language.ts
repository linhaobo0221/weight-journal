export const languagePreferences = ['system', 'zh-CN', 'ja', 'en'] as const;

export type LanguagePreference = (typeof languagePreferences)[number];

export type AppLanguage = Exclude<LanguagePreference, 'system'>;

/** Resolve the first supported system language; unsupported locales use English. */
export function resolveLanguage(
  preference: LanguagePreference,
  languageTags: readonly string[],
): AppLanguage {
  if (preference !== 'system') return preference;

  for (const tag of languageTags) {
    const code = tag.toLowerCase().split(/[-_]/)[0];

    if (code === 'zh') return 'zh-CN';

    if (code === 'ja' || code === 'en') return code;
  }

  return 'en';
}
