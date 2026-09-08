import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useCompletionController } from '@/features/onboarding/hooks/useCompletionController';
import { NotificationPreview } from '@/features/onboarding/ui/NotificationPreview';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { SetupHeader } from '@/features/onboarding/ui/SetupHeader';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './NotificationPermissionPage.styles';

export default function NotificationPermissionPage() {
  const router = useRouter();
  const controller = useCompletionController();

  const { language, copy, busy, error } = controller;
  const actionLabel = error ? copy.common.retry : copy.notification.allow;

  return (
    <OnboardingScreen
      footer={
        <>
          <PrimaryButton
            language={language}
            label={busy ? copy.common.saving : actionLabel}
            disabled={busy}
            onPress={() => {
              void (error ? controller.retry() : controller.submit('requested'));
            }}
            testID="notification-allow"
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.notification.skip}
            accessibilityState={{ disabled: busy }}
            disabled={busy}
            onPress={() => {
              void controller.submit('skipped');
            }}
            hitSlop={10}
            style={styles.skip}
            testID="notification-skip"
          >
            <AppText language={language} style={styles.skipText}>
              {copy.notification.skip}
            </AppText>
          </Pressable>
        </>
      }
    >
      <SetupHeader
        language={language}
        copy={copy.notification}
        step={7}
        back={{
          label: copy.common.back,
          disabled: busy,

          onPress: () =>
            router.canGoBack() ? router.back() : router.replace(onboardingRoutes.privacy),
        }}
      />

      <View style={styles.preview}>
        <NotificationPreview
          language={language}
          copy={copy.notification}
          reminders={controller.reminders}
        />
      </View>

      <View style={styles.promiseBox}>
        <AppText language={language} weight="bold" style={styles.promise}>
          {copy.notification.promise}
        </AppText>
      </View>

      <View style={styles.explanationBox}>
        <AppText language={language} style={styles.explanation}>
          {copy.notification.explanation}
        </AppText>
      </View>

      {error && (
        <AppText
          language={language}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.error}
        >
          {error}
        </AppText>
      )}
    </OnboardingScreen>
  );
}
