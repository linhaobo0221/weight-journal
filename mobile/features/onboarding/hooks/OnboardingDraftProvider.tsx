import { useLocales } from 'expo-localization';
import { createContext, type PropsWithChildren, use, useState } from 'react';
import type { ReminderPeriod, ReminderPreference, SettingsDraft } from '@/features/settings';
import { type AppLanguage, type LanguagePreference, resolveLanguage } from '@/shared/i18n/language';
import { type Translations, translations } from '@/shared/i18n/translations';
import type { WeightUnit } from '@/shared/utils/weight';

type OnboardingDraftContextValue = {
  draftLanguage: LanguagePreference;
  setDraftLanguage: (language: LanguagePreference) => void;
  draftWeightUnit: WeightUnit;
  setDraftWeightUnit: (unit: WeightUnit) => void;
  draftHeightCm: number | null;
  setDraftHeightCm: (height: number | null) => void;
  draftGoalWeightGrams: number | null;
  setDraftGoalWeightGrams: (grams: number | null) => void;
  draftReminders: SettingsDraft['reminders'];
  setDraftReminder: (period: ReminderPeriod, update: Partial<ReminderPreference>) => void;
  draft: SettingsDraft;
  language: AppLanguage;
  copy: Translations;
};

const OnboardingDraftContext = createContext<OnboardingDraftContextValue | null>(null);

/** Uncommitted wizard state, persisted together only by the final permission screen. */
export function OnboardingDraftProvider({ children }: PropsWithChildren) {
  const [draftLanguage, setDraftLanguage] = useState<LanguagePreference>('system');
  const [draftWeightUnit, setDraftWeightUnit] = useState<WeightUnit>('kg');
  const [draftHeightCm, setDraftHeightCm] = useState<number | null>(null);
  const [draftGoalWeightGrams, setDraftGoalWeightGrams] = useState<number | null>(null);
  const [draftReminders, setDraftReminders] = useState<SettingsDraft['reminders']>({
    morning: { enabled: true, minuteOfDay: 420 },
    evening: { enabled: true, minuteOfDay: 1260 },
  });
  const setDraftReminder = (period: ReminderPeriod, update: Partial<ReminderPreference>) => {
    setDraftReminders((current) => ({ ...current, [period]: { ...current[period], ...update } }));
  };
  const locales = useLocales();
  const language = resolveLanguage(
    draftLanguage,
    locales.map((locale) => locale.languageTag),
  );
  return (
    <OnboardingDraftContext
      value={{
        draftLanguage,
        setDraftLanguage,
        draftWeightUnit,
        setDraftWeightUnit,
        draftHeightCm,
        setDraftHeightCm,
        draftGoalWeightGrams,
        setDraftGoalWeightGrams,
        draftReminders,
        setDraftReminder,
        draft: {
          language: draftLanguage,
          weightUnit: draftWeightUnit,
          heightCm: draftHeightCm,
          goalWeightGrams: draftGoalWeightGrams,
          reminders: draftReminders,
        },
        language,
        copy: translations[language],
      }}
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
