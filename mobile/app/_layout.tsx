import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { OnboardingDraftProvider } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import OnboardingLayout from '@/features/onboarding/pages/OnboardingLayout';
import AppBootstrap from '@/features/startup/pages/AppBootstrap';
import { styles } from '@/features/startup/pages/AppBootstrap.styles';
import { MotionPreferencesProvider } from '@/shared/hooks/MotionPreferences';
import { AppPrivacyBoundary } from '@/shared/ui/AppPrivacyBoundary';

export const unstable_settings = { initialRouteName: 'index' };

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.background}>
      <MotionPreferencesProvider>
        <AppPrivacyBoundary scope="window" testID="app-background-blur">
          <AppBootstrap>
            <OnboardingDraftProvider>
              <OnboardingLayout />
            </OnboardingDraftProvider>
          </AppBootstrap>
        </AppPrivacyBoundary>
      </MotionPreferencesProvider>

      <StatusBar style="dark" />
    </GestureHandlerRootView>
  );
}
