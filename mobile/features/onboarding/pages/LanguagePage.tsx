import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { LanguageGreeting } from '@/features/onboarding/ui/LanguageGreeting';
import { LanguageOption } from '@/features/onboarding/ui/LanguageOption';
import { OnboardingHeader } from '@/features/onboarding/ui/OnboardingHeader';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { SetupProgress } from '@/features/onboarding/ui/SetupProgress';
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
      // The next Figma screen (units, 103:296) is outside the approved two-page scope.
      footer={
        <PrimaryButton
          label={copy.language.continue}
          language={language}
          disabled
          testID="language-continue"
        />
      }
    >
      <OnboardingHeader
        title={copy.language.title}
        subtitle={copy.language.subtitle}
        language={language}
        back={{
          label: copy.common.back,
          onPress: () => {
            if (router.canGoBack()) router.back();
            else router.replace(onboardingRoutes.welcome);
          },
        }}
      />
      <View style={styles.progress}>
        <SetupProgress
          language={language}
          label={copy.language.progress}
          value={copy.language.progressValue}
        />
      </View>
      <View style={styles.greeting}>
        <LanguageGreeting language={language} copy={copy.language} />
      </View>
      <View
        style={styles.options}
        accessibilityRole="radiogroup"
        accessibilityLabel={copy.language.title}
      >
        {languagePreferences.map((option) => (
          <LanguageOption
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
