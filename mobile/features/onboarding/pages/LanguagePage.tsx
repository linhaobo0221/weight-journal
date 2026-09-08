import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { LanguageGreeting } from '@/features/onboarding/ui/LanguageGreeting';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { SetupHeader } from '@/features/onboarding/ui/SetupHeader';
import { SetupOption } from '@/features/onboarding/ui/SetupOption';
import {
  type AppLanguage,
  type LanguagePreference,
  languagePreferences,
} from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './LanguagePage.styles';

export default function LanguagePage() {
  const router = useRouter();
  const { language, draftLanguage, copy, setDraftLanguage } = useOnboardingDraft();

  const labels = {
    system: copy.language.system,
    'zh-CN': copy.language.chinese,
    ja: copy.language.japanese,
    en: copy.language.english,
  };

  const labelLanguages: Record<LanguagePreference, AppLanguage> = {
    system: language,
    'zh-CN': language === 'en' ? 'en' : 'zh-CN',
    ja: language === 'en' ? 'en' : 'ja',
    en: 'en',
  };

  return (
    <OnboardingScreen
      footer={
        <PrimaryButton
          label={copy.language.continue}
          language={language}
          onPress={() => router.navigate(onboardingRoutes.unit)}
          testID="language-continue"
        />
      }
    >
      <SetupHeader
        copy={copy.language}
        step={1}
        language={language}
        back={{
          label: copy.common.back,

          onPress: () => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace(onboardingRoutes.welcome);
            }
          },
        }}
      />

      <View style={styles.greeting}>
        <LanguageGreeting language={language} copy={copy.language} />
      </View>

      <View
        style={styles.options}
        accessibilityRole="radiogroup"
        accessibilityLabel={copy.language.title}
      >
        {languagePreferences.map((option) => (
          <SetupOption
            key={option}
            label={labels[option]}
            textLanguage={labelLanguages[option]}
            language={language}
            selected={draftLanguage === option}
            onPress={() => setDraftLanguage(option)}
            testID={`language-option-${option}`}
          />
        ))}
      </View>

      <View style={styles.noteBox}>
        <AppText language={language} style={styles.note}>
          {copy.language.note}
        </AppText>
      </View>
    </OnboardingScreen>
  );
}
