import { useLocales } from 'expo-localization';
import { useIsFocused, useNavigation, useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';
import { Alert, AppState } from 'react-native';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

/** 生成和预览只读语言快照；导航不携带口令或用户数据。 */
export function useBackupPageController() {
  const router = useRouter();
  const navigation = useNavigation();
  const focused = useIsFocused();

  const locales = useLocales();
  const { settings } = useAppSettings();
  const { appActive } = useMotionPreferences();

  const closing = useRef(false);

  const active = focused && appActive;

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  const back = useCallback(() => {
    if (!active || closing.current) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.backupPassword);
    }
  }, [active, router]);

  const openPreview = useCallback(() => {
    // 最后一步与原生返回或后台事件相邻时，不能由迟到回调打开新页面。
    if (closing.current || !navigation.isFocused() || AppState.currentState !== 'active') {
      return;
    }

    closing.current = true;
    router.replace(appRoutes.backupPreview);
  }, [navigation, router]);

  const explainMockSave = useCallback(() => {
    if (!active || closing.current) {
      return;
    }

    Alert.alert(copy.backupCreation.mockTitle, copy.backupCreation.mockSaveMessage);
  }, [active, copy.backupCreation]);

  return { language, copy, active, back, openPreview, explainMockSave };
}
