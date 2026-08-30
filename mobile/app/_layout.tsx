import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { NotoSansJP_400Regular } from '@expo-google-fonts/noto-sans-jp/400Regular';
import { NotoSansJP_500Medium } from '@expo-google-fonts/noto-sans-jp/500Medium';
import { NotoSansJP_700Bold } from '@expo-google-fonts/noto-sans-jp/700Bold';
import { NotoSansSC_400Regular } from '@expo-google-fonts/noto-sans-sc/400Regular';
import { NotoSansSC_500Medium } from '@expo-google-fonts/noto-sans-sc/500Medium';
import { NotoSansSC_700Bold } from '@expo-google-fonts/noto-sans-sc/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AppDataProvider, useAppData } from '@/features/app-data/context/AppDataContext';
import { HistoryRecordProvider } from '@/features/history/context/HistoryRecordContext';
import { useNativeSplashController } from '@/features/startup/hooks/useNativeSplashController';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
    NotoSansJP_400Regular,
    NotoSansJP_500Medium,
    NotoSansJP_700Bold,
    NotoSansSC_400Regular,
    NotoSansSC_500Medium,
    NotoSansSC_700Bold,
  });

  if (fontError) {
    throw fontError;
  }

  return (
    <AppDataProvider>
      <AppNavigator areFontsReady={fontsLoaded} />
    </AppDataProvider>
  );
}

function AppNavigator({ areFontsReady }: { areFontsReady: boolean }) {
  const appData = useAppData();
  const isAppReady = areFontsReady && appData.status === 'ready';

  useNativeSplashController(isAppReady);

  if (appData.status === 'error') {
    throw appData.error;
  }

  if (!isAppReady) {
    return null;
  }

  return (
    <HistoryRecordProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="dark" />
    </HistoryRecordProvider>
  );
}
