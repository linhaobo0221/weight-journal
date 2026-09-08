import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { HorizonCard } from '@/features/onboarding/ui/HorizonCard';
import { OnboardingHeader } from '@/features/onboarding/ui/OnboardingHeader';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './WelcomePage.styles';

export default function WelcomePage() {
  const router = useRouter();

  const {
    language,
    copy: { welcome },
  } = useOnboardingDraft();

  return (
    <OnboardingScreen
      footer={
        <>
          <PrimaryButton
            label={welcome.start}
            language={language}
            onPress={() => router.navigate(onboardingRoutes.language)}
            testID="welcome-start"
          />

          <View style={styles.footnoteBox}>
            <AppText language={language} style={styles.footnote}>
              {welcome.footnote}
            </AppText>
          </View>
        </>
      }
    >
      <OnboardingHeader title={welcome.title} subtitle={welcome.subtitle} language={language} />

      <View style={styles.horizon}>
        <HorizonCard language={language} copy={welcome} />
      </View>

      <View style={styles.statementBox}>
        <AppText language={language} weight="bold" style={styles.statement}>
          {welcome.statement}
        </AppText>
      </View>

      <View style={styles.descriptionBox}>
        <AppText language={language} style={styles.description}>
          {welcome.description}
        </AppText>
      </View>
    </OnboardingScreen>
  );
}
