import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import { getBackupPasswordValidation } from '@/features/settings/model/backupPassword';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

/** 口令仅属于当前页面会话；页面卸载后释放，不进入数据库、导航参数或全局状态。 */
export function useBackupPasswordController() {
  const router = useRouter();
  const focused = useIsFocused();

  const locales = useLocales();
  const { settings } = useAppSettings();
  const { appActive } = useMotionPreferences();

  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmationTouched, setConfirmationTouched] = useState(false);

  const closing = useRef(false);
  const navigating = useRef(false);

  const active = focused && appActive;

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  const validation = getBackupPasswordValidation({
    password,
    confirmation,
    passwordTouched,
    confirmationTouched,
  });

  const changePassword = useCallback(
    (value: string) => {
      if (!active || closing.current || navigating.current) {
        return;
      }

      setPassword(value);
    },
    [active],
  );

  const changeConfirmation = useCallback(
    (value: string) => {
      if (!active || closing.current || navigating.current) {
        return;
      }

      setConfirmation(value);
    },
    [active],
  );

  const validatePassword = useCallback(() => {
    if (active && !closing.current && !navigating.current) {
      setPasswordTouched(true);
    }
  }, [active]);

  const validateConfirmation = useCallback(() => {
    if (active && !closing.current && !navigating.current) {
      setPasswordTouched(true);
      setConfirmationTouched(true);
    }
  }, [active]);

  const back = useCallback(() => {
    if (!active || closing.current || navigating.current) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.dataPrivacy);
    }
  }, [active, router]);

  const generate = useCallback(() => {
    if (!active || closing.current || navigating.current || !validation.ready) {
      return;
    }

    navigating.current = true;
    router.push(appRoutes.backupCreating);
  }, [active, validation.ready, router]);

  useEffect(() => {
    if (focused) {
      navigating.current = false;
    }
  }, [focused]);

  return {
    language,
    copy,
    active,
    password,
    confirmation,
    validation,
    changePassword,
    changeConfirmation,
    validatePassword,
    validateConfirmation,
    generate,
    back,
  };
}
