import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { PrivacyDetails } from '@/features/onboarding/ui/PrivacyDetails';
import { SetupHeader } from '@/features/onboarding/ui/SetupHeader';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './PrivacyPage.styles';

export default function PrivacyPage() {
  const router = useRouter();
  const { language, copy } = useOnboardingDraft();

  return (
    <OnboardingScreen
      footer={
        <PrimaryButton
          language={language}
          label={copy.privacy.continue}
          onPress={() => router.navigate(onboardingRoutes.notificationPermission)}
          testID="privacy-continue"
        />
      }
    >
      <SetupHeader
        language={language}
        copy={copy.privacy}
        step={6}
        back={{
          label: copy.common.back,

          onPress: () =>
            router.canGoBack() ? router.back() : router.replace(onboardingRoutes.reminder),
        }}
      />

      <View style={styles.content}>
        <PrivacyDetails language={language} copy={copy.privacy} />
      </View>
    </OnboardingScreen>
  );
}
