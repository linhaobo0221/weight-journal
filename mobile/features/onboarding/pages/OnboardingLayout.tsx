import { Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onboardingScreens } from '@/features/onboarding/constants/routes';
import { useAppSettings } from '@/features/settings';
import { navigationTransition } from '@/shared/constants/navigation';
import { appRoutes, appScreens } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { AppPrivacyBoundary } from '@/shared/ui/AppPrivacyBoundary';
import { styles } from './OnboardingLayout.styles';

/** Native Stack 统一管理整页 slide、返回手势和 Android 系统返回。 */
export default function OnboardingLayout() {
  const { reduceMotion, appActive } = useMotionPreferences();
  const { settings } = useAppSettings();
  const pathname = usePathname();
  const { period } = useGlobalSearchParams<{ period?: string }>();

  const entry = pathname === appRoutes.weightEntry;

  // 与导航共用已提交设置快照；启动和整段引导不因系统非活动状态出现模糊。
  return (
    <AppPrivacyBoundary enabled={settings !== null} scope="window" testID="app-background-blur">
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={[styles.safeArea, entry && (period === 'evening' ? styles.evening : styles.morning)]}
      >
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
            <Stack.Screen name={appScreens.weightEntry} />
            <Stack.Screen name={appScreens.historyDay} />
            <Stack.Screen name={appScreens.dataPrivacy} />
            <Stack.Screen name={appScreens.backup} />
            <Stack.Screen name={appScreens.restore} />
          </Stack.Protected>
        </Stack>
      </SafeAreaView>
    </AppPrivacyBoundary>
  );
}
