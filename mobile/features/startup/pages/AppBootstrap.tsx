import { loadAsync } from 'expo-font';
import { getLocales } from 'expo-localization';
import * as SplashScreen from 'expo-splash-screen';
import { type PropsWithChildren, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fontResources } from '@/shared/constants/fonts';
import { MotionPreferencesProvider } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { styles } from './AppBootstrap.styles';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

type StartupState = { status: 'loading' } | { status: 'error' } | { status: 'ready' };

/** Formal UI only appears after all local font resources are loaded. */
export default function AppBootstrap({ children }: PropsWithChildren) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<StartupState>({ status: 'loading' });

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt deliberately reopens failed startup resources when the user retries.
  useEffect(() => {
    let disposed = false;
    const initialize = async () => {
      try {
        await loadAsync(fontResources);
        // Start the welcome animation only after the native splash has been dismissed.
        if (disposed) return;
        await SplashScreen.hideAsync().catch(() => undefined);
        if (!disposed) setState({ status: 'ready' });
      } catch {
        if (!disposed) setState({ status: 'error' });
      }
    };
    void initialize();
    return () => {
      disposed = true;
    };
  }, [attempt]);

  useEffect(() => {
    if (state.status === 'error') void SplashScreen.hideAsync().catch(() => undefined);
  }, [state.status]);

  if (state.status === 'loading') return <View style={styles.background} />;
  if (state.status === 'error') {
    const language = resolveLanguage(
      'system',
      getLocales().map((locale) => locale.languageTag),
    );
    const copy = translations[language].common;
    // Resource failure UI intentionally uses a system font; it is not the formal app UI.
    return (
      <View style={[styles.background, styles.error]}>
        <Text accessibilityRole="header" style={styles.errorTitle}>
          {copy.startupErrorTitle}
        </Text>
        <Text style={styles.errorBody}>{copy.startupErrorBody}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.retry}
          onPress={() => {
            setState({ status: 'loading' });
            setAttempt((value) => value + 1);
          }}
          style={({ pressed }) => [styles.retry, pressed && styles.retryPressed]}
        >
          <Text style={styles.retryLabel}>{copy.retry}</Text>
        </Pressable>
      </View>
    );
  }
  return <MotionPreferencesProvider>{children}</MotionPreferencesProvider>;
}
