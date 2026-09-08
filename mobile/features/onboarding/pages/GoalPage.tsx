import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useGoalController } from '@/features/onboarding/hooks/useGoalController';
import { GoalPicker } from '@/features/onboarding/ui/GoalPicker';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { SetupHeader } from '@/features/onboarding/ui/SetupHeader';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './GoalPage.styles';

export default function GoalPage() {
  const router = useRouter();
  const controller = useGoalController();

  const { language, copy } = controller;

  return (
    <OnboardingScreen
      footer={
        <>
          <PrimaryButton
            language={language}
            label={copy.goal.continue}
            testID="goal-continue"
            onPress={() => {
              controller.ruler.stop();
              router.navigate(onboardingRoutes.reminder);
            }}
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.goal.skip}
            hitSlop={10}
            style={styles.skip}
            onPress={() => {
              controller.skip();
              router.navigate(onboardingRoutes.reminder);
            }}
            testID="goal-skip"
          >
            <AppText language={language} style={styles.skipText}>
              {copy.goal.skip}
            </AppText>
          </Pressable>
        </>
      }
    >
      <SetupHeader
        language={language}
        copy={copy.goal}
        step={4}
        back={{
          label: copy.common.back,

          onPress: () =>
            router.canGoBack() ? router.back() : router.replace(onboardingRoutes.height),
        }}
      />

      <View style={styles.target}>
        <GoalPicker
          language={language}
          copy={copy.goal}
          unit={controller.unit}
          value={controller.value}
          maxTick={controller.maxTick}
          ruler={controller.ruler}
          onAdjust={controller.adjustGoal}
        />
      </View>

      <View style={styles.info}>
        <View style={styles.infoTitleBox}>
          <AppText language={language} weight="medium" style={styles.infoTitle}>
            {copy.goal.infoTitle}
          </AppText>
        </View>

        <View style={styles.infoBodyBox}>
          <AppText language={language} style={styles.infoBody}>
            {copy.goal.info}
          </AppText>
        </View>
      </View>
    </OnboardingScreen>
  );
}
