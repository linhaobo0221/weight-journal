import { useLocales } from 'expo-localization';
import { useIsFocused, useNavigation, useRouter } from 'expo-router';
import { CommonActions } from 'expo-router/react-navigation';
import { useCallback, useRef } from 'react';
import { AppState } from 'react-native';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import { useBackupFlow } from '@/features/settings/hooks/BackupFlowProvider';
import { appRoutes, appScreens } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

/** 生成和预览只读语言快照；导航不携带口令或用户数据。 */
export function useBackupPageController() {
  const flow = useBackupFlow();

  const { cancelCreation } = flow;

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
    cancelCreation();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.backupPassword);
    }
  }, [active, router, cancelCreation]);

  const openPreview = useCallback(() => {
    // 最后一步与原生返回或后台事件相邻时，不能由迟到回调打开新页面。
    if (closing.current || !navigation.isFocused() || AppState.currentState !== 'active') {
      return;
    }

    closing.current = true;
    router.replace(appRoutes.backupPreview);
  }, [navigation, router]);

  const openSuccess = useCallback(() => {
    if (closing.current || !navigation.isFocused() || AppState.currentState !== 'active') {
      return;
    }

    closing.current = true;

    // 结束组内编辑历史，系统返回也直接回到数据与隐私，不能重新保存同次备份。
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: appScreens.backupSuccess }] }),
    );
  }, [navigation]);

  const restart = useCallback(() => {
    if (!active || closing.current) {
      return;
    }

    closing.current = true;
    cancelCreation();
    router.dismissTo(appRoutes.backupPassword);
  }, [active, router, cancelCreation]);

  const finish = useCallback(
    (destination: typeof appRoutes.today | typeof appRoutes.dataPrivacy) => {
      if (!active || closing.current) {
        return;
      }

      closing.current = true;
      router.dismissTo(destination);
    },
    [active, router],
  );

  return { language, copy, active, focused, flow, back, openPreview, openSuccess, restart, finish };
}
