import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onboardingScreens } from '@/features/onboarding/constants/routes';
import { useAppSettings } from '@/features/settings';
import { navigationTransition } from '@/shared/constants/navigation';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { styles } from './OnboardingLayout.styles';

/** Native Stack owns the full-page slide, back gesture and Android system back. */
export default function OnboardingLayout() {
  const { reduceMotion, appActive } = useMotionPreferences();
  const { settings } = useAppSettings();
  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack
        initialRouteName={settings ? onboardingScreens.complete : onboardingScreens.welcome}
        screenOptions={{
          ...navigationTransition,
          headerShown: false,
          contentStyle: styles.content,
          animation: reduceMotion || !appActive ? 'none' : navigationTransition.animation,
        }}
      >
        <Stack.Protected guard={!settings}>
          <Stack.Screen name={onboardingScreens.welcome} />
          <Stack.Screen name={onboardingScreens.language} />
          <Stack.Screen name={onboardingScreens.unit} />
          <Stack.Screen name={onboardingScreens.height} />
          <Stack.Screen name={onboardingScreens.goal} />
          <Stack.Screen name={onboardingScreens.reminder} />
          <Stack.Screen name={onboardingScreens.reminderTime} />
          <Stack.Screen name={onboardingScreens.privacy} />
          <Stack.Screen name={onboardingScreens.notificationPermission} />
        </Stack.Protected>
        <Stack.Protected guard={settings !== null}>
          <Stack.Screen name={onboardingScreens.complete} />
        </Stack.Protected>
      </Stack>
    </SafeAreaView>
  );
}
