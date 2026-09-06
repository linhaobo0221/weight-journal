import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useHeightController } from '@/features/onboarding/hooks/useHeightController';
import { HeightAbout } from '@/features/onboarding/ui/HeightAbout';
import { HeightPicker } from '@/features/onboarding/ui/HeightPicker';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { SetupHeader } from '@/features/onboarding/ui/SetupHeader';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './HeightPage.styles';

/** Optional height remains an in-memory draft until the final setup transaction. */
export default function HeightPage() {
  const router = useRouter();
  const controller = useHeightController();
  const { language, copy } = controller;
  return (
    <OnboardingScreen
      footer={
        <>
          <PrimaryButton
            label={copy.height.continue}
            language={language}
            onPress={() => {
              if (controller.prepareContinue()) router.navigate(onboardingRoutes.goal);
            }}
            testID="height-continue"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.height.skip}
            onPress={() => {
              controller.skip();
              router.navigate(onboardingRoutes.goal);
            }}
            hitSlop={10}
            style={styles.skip}
            testID="height-skip"
          >
            <AppText language={language} style={styles.skipText}>
              {copy.height.skip}
            </AppText>
          </Pressable>
        </>
      }
    >
      <SetupHeader
        copy={copy.height}
        step={3}
        language={language}
        back={{
          label: copy.common.back,
          onPress: () => {
            if (router.canGoBack()) router.back();
            else router.replace(onboardingRoutes.unit);
          },
        }}
      />
      <View style={styles.picker}>
        <HeightPicker
          language={language}
          copy={copy.height}
          inputRef={controller.inputRef}
          text={controller.text}
          editing={controller.editing}
          error={controller.error}
          showInput={controller.showInput}
          value={controller.value}
          ruler={controller.ruler}
          onEdit={controller.beginInput}
          onChangeText={controller.changeText}
          onFinish={controller.finishInput}
          onAdjust={controller.adjustHeight}
        />
      </View>
      <View style={styles.about}>
        <HeightAbout language={language} copy={copy.height} />
      </View>
    </OnboardingScreen>
  );
}
