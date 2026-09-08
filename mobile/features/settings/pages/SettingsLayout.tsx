import { Stack } from 'expo-router';
import { navigationTransition } from '@/shared/constants/navigation';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { styles } from './SettingsLayout.styles';

/** 设置内部页面共用整页 slide；安全区和底栏仍由上层导航持有。 */
export default function SettingsLayout() {
  const { reduceMotion, appActive } = useMotionPreferences();

  return (
    <Stack
      initialRouteName="index"
      screenOptions={{
        ...navigationTransition,
        headerShown: false,
        contentStyle: styles.content,
        animation: reduceMotion || !appActive ? 'none' : navigationTransition.animation,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="goal-weight" />

      <Stack.Screen name="height" />
      <Stack.Screen name="weight-unit" />
      <Stack.Screen name="reminder-time" />
      <Stack.Screen name="language" />
    </Stack>
  );
}
