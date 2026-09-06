import { isLoaded, loadAsync } from 'expo-font';
import { getLocales } from 'expo-localization';
import * as SplashScreen from 'expo-splash-screen';
import { type PropsWithChildren, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppSettingsProvider, readSettings, type UserSettings } from '@/features/settings';
import { reportStartupFailure } from '@/features/startup/api/startupDiagnostics';
import { fontResources } from '@/shared/constants/fonts';
import { MotionPreferencesProvider } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { styles } from './AppBootstrap.styles';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

type StartupState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; settings: UserSettings | null };

/** Formal UI waits for fonts and the authoritative SQLite completion state. */
export default function AppBootstrap({ children }: PropsWithChildren) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<StartupState>({ status: 'loading' });
  const splashHidden = useRef(false);

  const revealContent = () => {
    if (splashHidden.current) return;
    splashHidden.current = true;
    void SplashScreen.hideAsync().catch(() => {
      splashHidden.current = false;
    });
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt deliberately reopens failed startup resources when the user retries.
  useEffect(() => {
    let disposed = false;
    const initialize = async () => {
      try {
        const [, settings] = await Promise.all([
          loadAsync(fontResources)
            .then(() => {
              if (!Object.keys(fontResources).every(isLoaded)) {
                throw new Error('INCOMPLETE_STARTUP_FONTS');
              }
            })
            .catch((error: unknown) => {
              reportStartupFailure('fonts', error);
              throw error;
            }),
          readSettings().catch((error: unknown) => {
            reportStartupFailure('settings', error);
            throw error;
          }),
        ]);
        // Mount ready content first; its native layout callback dismisses the splash.
        if (!disposed) setState({ status: 'ready', settings });
      } catch {
        if (!disposed) setState({ status: 'error' });
      }
    };
    void initialize();
    return () => {
      disposed = true;
    };
  }, [attempt]);

  if (state.status === 'loading') return null;
  if (state.status === 'error') {
    const language = resolveLanguage(
      'system',
      getLocales().map((locale) => locale.languageTag),
    );
    const copy = translations[language].common;
    // Resource failure UI intentionally uses a system font; it is not the formal app UI.
    return (
      <View onLayout={revealContent} style={[styles.background, styles.error]}>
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
  return (
    <View onLayout={revealContent} style={styles.background}>
      <MotionPreferencesProvider>
        <AppSettingsProvider initialSettings={state.settings}>{children}</AppSettingsProvider>
      </MotionPreferencesProvider>
    </View>
  );
}
