import { useLocales } from 'expo-localization';
import { createContext, type PropsWithChildren, use, useState } from 'react';

import { type AppLanguage, type LanguagePreference, resolveLanguage } from '@/shared/i18n/language';
import { type Translations, translations } from '@/shared/i18n/translations';

type OnboardingDraftContextValue = {
  draftLanguage: LanguagePreference;
  setDraftLanguage: (language: LanguagePreference) => void;
  language: AppLanguage;
  copy: Translations;
};

const OnboardingDraftContext = createContext<OnboardingDraftContextValue | null>(null);

/** Uncommitted wizard state. A future final step will persist the entire draft in one transaction. */
export function OnboardingDraftProvider({ children }: PropsWithChildren) {
  const [draftLanguage, setDraftLanguage] = useState<LanguagePreference>('system');
  const locales = useLocales();
  const language = resolveLanguage(
    draftLanguage,
    locales.map((locale) => locale.languageTag),
  );
  return (
    <OnboardingDraftContext
      value={{ draftLanguage, setDraftLanguage, language, copy: translations[language] }}
    >
      {children}
    </OnboardingDraftContext>
  );
}

export function useOnboardingDraft() {
  const context = use(OnboardingDraftContext);
  if (!context) throw new Error('OnboardingDraftProvider is required');
  return context;
}
