import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { OnboardingDraftProvider } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import OnboardingLayout from '@/features/onboarding/pages/OnboardingLayout';
import AppBootstrap from '@/features/startup/pages/AppBootstrap';
import { styles } from '@/features/startup/pages/AppBootstrap.styles';

export const unstable_settings = { initialRouteName: 'index' };

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.background}>
      <AppBootstrap>
        <OnboardingDraftProvider>
          <OnboardingLayout />
        </OnboardingDraftProvider>
      </AppBootstrap>

      <StatusBar style="dark" />
    </GestureHandlerRootView>
  );
}
