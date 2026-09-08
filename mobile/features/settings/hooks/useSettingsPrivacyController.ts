import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { type PrivacyDocument, privacyLinks } from '@/features/settings/constants/privacyLinks';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

/** 本页只展示既有数据原则；仅明确点击政策链接时交给系统打开。 */
export function useSettingsPrivacyController() {
  const router = useRouter();
  const focused = useIsFocused();

  const locales = useLocales();
  const { settings } = useAppSettings();
  const { appActive } = useMotionPreferences();

  const [opening, setOpening] = useState(false);
  const [failedDocument, setFailedDocument] = useState<PrivacyDocument | null>(null);

  const mounted = useRef(true);
  const locked = useRef(false);
  const closing = useRef(false);
  const navigating = useRef(false);

  const active = focused && appActive;

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  const openDocument = useCallback(
    async (document: PrivacyDocument) => {
      if (!active || locked.current || closing.current || navigating.current) {
        return;
      }

      locked.current = true;
      setOpening(true);
      setFailedDocument(null);

      try {
        await Linking.openURL(privacyLinks[document]);
      } catch {
        if (mounted.current) {
          setFailedDocument(document);
        }
      } finally {
        locked.current = false;

        if (mounted.current) {
          setOpening(false);
        }
      }
    },
    [active],
  );

  const retryDocument = useCallback(() => {
    if (failedDocument) {
      void openDocument(failedDocument);
    }
  }, [failedDocument, openDocument]);

  const back = useCallback(() => {
    if (!active || closing.current || navigating.current) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.settings);
    }
  }, [active, router]);

  const openBackupPassword = useCallback(() => {
    if (!active || locked.current || closing.current || navigating.current) {
      return;
    }

    navigating.current = true;
    router.push(appRoutes.backupPassword);
  }, [active, router]);

  const openRestore = useCallback(() => {
    if (!active || locked.current || closing.current || navigating.current) {
      return;
    }

    navigating.current = true;
    router.push(appRoutes.restoreSelect);
  }, [active, router]);

  useEffect(() => {
    if (focused) {
      navigating.current = false;
    }
  }, [focused]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  return {
    language,
    copy,
    active,
    opening,
    linkError: failedDocument !== null,
    openDocument,
    retryDocument,
    openBackupPassword,
    openRestore,
    back,
  };
}
