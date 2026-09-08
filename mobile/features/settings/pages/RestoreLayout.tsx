import { Stack } from 'expo-router';
import { RestoreFlowProvider } from '@/features/settings/hooks/RestoreFlowProvider';
import { navigationTransition } from '@/shared/constants/navigation';
import { appScreens } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { styles } from './RestoreLayout.styles';

export default function RestoreLayout() {
  const { reduceMotion, appActive } = useMotionPreferences();

  return (
    <RestoreFlowProvider>
      <Stack
        screenOptions={{
          ...navigationTransition,
          headerShown: false,
          contentStyle: styles.content,
          animation: reduceMotion || !appActive ? 'none' : navigationTransition.animation,
        }}
      >
        <Stack.Screen name={appScreens.restoreSelect} />
        <Stack.Screen name={appScreens.restorePassword} />
        <Stack.Screen name={appScreens.restoreConfirm} />
        <Stack.Screen name={appScreens.restoreProcessing} />
        <Stack.Screen name={appScreens.restoreInvalid} />
        <Stack.Screen name={appScreens.restoreSuccess} />
      </Stack>
    </RestoreFlowProvider>
  );
}
