import { isLoaded, loadAsync } from 'expo-font';
import { getLocales } from 'expo-localization';
import * as SplashScreen from 'expo-splash-screen';
import { type PropsWithChildren, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppSettingsProvider, readSettings, type UserSettings } from '@/features/settings';
import { reportStartupFailure } from '@/features/startup/api/startupDiagnostics';
import { fontResources } from '@/shared/constants/fonts';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { styles } from './AppBootstrap.styles';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

const splashMinimumDurationMs = 1500;

type StartupState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; settings: UserSettings | null };

/** 字体与设置并行读取；只有两项均成功才把启动快照交给页面发布。 */
async function loadStartupSettings(): Promise<UserSettings | null> {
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

  return settings;
}

/** 正式 UI 等待字体就绪及 SQLite 的权威引导完成状态。 */
export default function AppBootstrap({ children }: PropsWithChildren) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<StartupState>({ status: 'loading' });
  const [minimumDurationElapsed, setMinimumDurationElapsed] = useState(false);
  const [contentLaidOut, setContentLaidOut] = useState(false);

  const splashHidden = useRef(false);
  const activeAttempt = useRef(0);

  const onContentLayout = useCallback((): void => {
    setContentLaidOut(true);
  }, []);

  const retry = useCallback((): void => {
    activeAttempt.current += 1;
    setContentLaidOut(false);
    setState({ status: 'loading' });
    setAttempt(activeAttempt.current);
  }, []);

  // 最短展示时间与资源加载并行，只在首次挂载计时；重试和回前台不追加等待。
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinimumDurationElapsed(true);
    }, splashMinimumDurationMs);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (
      !minimumDurationElapsed ||
      !contentLaidOut ||
      state.status === 'loading' ||
      splashHidden.current
    ) {
      return;
    }

    splashHidden.current = true;

    void SplashScreen.hideAsync().catch(() => {
      splashHidden.current = false;
    });
  }, [minimumDurationElapsed, contentLaidOut, state.status]);

  // 重试代次既触发重新加载，也拒绝旧代次的迟到结果；卸载仍由 disposed 取消发布。
  useEffect(() => {
    let disposed = false;

    void loadStartupSettings()
      .then((settings) => {
        // 先挂载就绪内容，布局与最短展示时间均完成后才隐藏 Splash。
        if (!disposed && attempt === activeAttempt.current) {
          setState({ status: 'ready', settings });
        }
      })
      .catch(() => {
        if (!disposed && attempt === activeAttempt.current) {
          setState({ status: 'error' });
        }
      });

    return () => {
      disposed = true;
    };
  }, [attempt]);

  if (state.status === 'loading') {
    return null;
  }

  if (state.status === 'error') {
    const language = resolveLanguage(
      'system',
      getLocales().map((locale) => locale.languageTag),
    );

    const copy = translations[language].common;

    // 资源失败页有意使用系统字体，但仍固定字号；不将其当作正式 App 字体回退。
    return (
      <View onLayout={onContentLayout} style={[styles.background, styles.error]}>
        <Text allowFontScaling={false} accessibilityRole="header" style={styles.errorTitle}>
          {copy.startupErrorTitle}
        </Text>

        <Text allowFontScaling={false} style={styles.errorBody}>
          {copy.startupErrorBody}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.retry}
          onPress={retry}
          style={({ pressed }) => [styles.retry, pressed && styles.retryPressed]}
        >
          <Text allowFontScaling={false} style={styles.retryLabel}>
            {copy.retry}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View onLayout={onContentLayout} style={styles.background}>
      <AppSettingsProvider initialSettings={state.settings}>{children}</AppSettingsProvider>
    </View>
  );
}
