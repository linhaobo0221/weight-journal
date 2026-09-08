import type { UserSettings } from '@/features/settings/model/userSettings';
import { type LanguagePreference, languagePreferences } from '@/shared/i18n/language';

export type LanguagePreferenceCommand = Readonly<{
  languagePreference: LanguagePreference;
  expectedLanguagePreference: LanguagePreference;
}>;

export type LanguagePreferenceSaveResult =
  | { readonly kind: 'saved'; readonly settings: UserSettings }
  | { readonly kind: 'conflict' };

/** 跟随系统是独立偏好，不把运行时解析出的语言当作用户明确选择。 */
export function isLanguagePreferenceCommandValid(command: LanguagePreferenceCommand): boolean {
  return (
    languagePreferences.includes(command.languagePreference) &&
    languagePreferences.includes(command.expectedLanguagePreference)
  );
}
