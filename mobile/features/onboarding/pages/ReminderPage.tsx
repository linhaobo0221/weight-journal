import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useReminderController } from '@/features/onboarding/hooks/useReminderController';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { ReminderCard } from '@/features/onboarding/ui/ReminderCard';
import { SetupHeader } from '@/features/onboarding/ui/SetupHeader';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './ReminderPage.styles';

export default function ReminderPage() {
  const router = useRouter();
  const controller = useReminderController();
  const { language, copy } = controller;
  return (
    <OnboardingScreen
      footer={
        <PrimaryButton
          language={language}
          label={copy.reminder.continue}
          onPress={() => {
            if (controller.finishInput()) router.navigate(onboardingRoutes.privacy);
          }}
          testID="reminder-continue"
        />
      }
    >
      <SetupHeader
        language={language}
        copy={copy.reminder}
        step={5}
        back={{
          label: copy.common.back,
          onPress: () => {
            if (!controller.finishInput()) return;
            if (router.canGoBack()) router.back();
            else router.replace(onboardingRoutes.goal);
          },
        }}
      />
      <View style={styles.cards}>
        <ReminderCard period="morning" controller={controller} />
        <ReminderCard period="evening" controller={controller} />
      </View>
      <AppText language={language} style={styles.note}>
        {copy.reminder.note}
      </AppText>
    </OnboardingScreen>
  );
}
