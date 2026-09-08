import { useLocales } from 'expo-localization';
import { useIsFocused, useNavigation, useRouter } from 'expo-router';
import { CommonActions } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import { useRestoreFlow } from '@/features/settings/hooks/RestoreFlowProvider';
import { appRoutes, appScreens } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

type RestoreDestination =
  | typeof appRoutes.restoreSelect
  | typeof appRoutes.restorePassword
  | typeof appRoutes.restoreConfirm
  | typeof appRoutes.restoreProcessing
  | typeof appRoutes.restoreInvalid;

export function useRestorePageController() {
  const flow = useRestoreFlow();
  const router = useRouter();
  const navigation = useNavigation();
  const focused = useIsFocused();

  const { appActive } = useMotionPreferences();
  const { settings } = useAppSettings();
  const locales = useLocales();

  const navigating = useRef(false);

  const active = focused && appActive;

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  useEffect(() => {
    if (focused) {
      navigating.current = false;
    }
  }, [focused]);

  const open = useCallback(
    (destination: RestoreDestination) => {
      if (navigating.current || !navigation.isFocused() || AppState.currentState !== 'active') {
        return;
      }

      navigating.current = true;
      router.push(destination);
    },
    [navigation, router],
  );

  const selectAgain = useCallback(() => {
    if (!active || navigating.current || !flow.session.reset()) {
      return;
    }

    navigating.current = true;
    router.dismissTo(appRoutes.restoreSelect);
  }, [active, flow.session, router]);

  const backupCurrent = useCallback(() => {
    if (!active || navigating.current) {
      return;
    }

    navigating.current = true;
    router.push(appRoutes.backupPassword);
  }, [active, router]);

  const finish = useCallback(
    (destination: typeof appRoutes.dataPrivacy | typeof appRoutes.today) => {
      if (!active || navigating.current || !flow.session.reset()) {
        return;
      }

      navigating.current = true;
      router.dismissTo(destination);
    },
    [active, flow.session, router],
  );

  const openSuccess = useCallback(() => {
    if (navigating.current || !navigation.isFocused() || AppState.currentState !== 'active') {
      return;
    }

    navigating.current = true;

    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: appScreens.restoreSuccess }] }),
    );
  }, [navigation]);

  return {
    active,
    focused,
    language,
    copy,
    flow,
    router,
    navigation,
    open,
    selectAgain,
    backupCurrent,
    finish,
    openSuccess,
  };
}
