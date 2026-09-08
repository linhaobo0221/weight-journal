import { Stack } from 'expo-router';
import { BackupFlowProvider } from '@/features/settings/hooks/BackupFlowProvider';
import { navigationTransition } from '@/shared/constants/navigation';
import { appScreens } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { styles } from './BackupLayout.styles';

/** 组内会话跨页保留密文；安全区继续由根导航及每页各处理一次。 */
export default function BackupLayout() {
  const { reduceMotion, appActive } = useMotionPreferences();

  return (
    <BackupFlowProvider>
      <Stack
        screenOptions={{
          ...navigationTransition,
          headerShown: false,
          contentStyle: styles.content,
          animation: reduceMotion || !appActive ? 'none' : navigationTransition.animation,
        }}
      >
        <Stack.Screen name={appScreens.backupPassword} />
        <Stack.Screen name={appScreens.backupCreating} />
        <Stack.Screen name={appScreens.backupPreview} />
        <Stack.Screen name={appScreens.backupSuccess} />
      </Stack>
    </BackupFlowProvider>
  );
}
