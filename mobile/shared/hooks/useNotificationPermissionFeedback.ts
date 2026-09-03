import { useCallback } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import type { ReminderNotificationPermissionState } from '@/infra/reminders/reminderService';
import type { AppLocale } from '@/shared/constants/translations';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';

export function useNotificationPermissionFeedback(locale: AppLocale) {
  const { t } = useAppTranslation(locale);

  const showPermissionUnavailable = useCallback(
    (permissionState: ReminderNotificationPermissionState | null) => {
      if (permissionState === null || permissionState === 'granted') {
        return;
      }

      Alert.alert(t('notifications.permissionTitle'), t('notifications.permissionBody'), [
        {
          style: 'cancel',
          text: t('notifications.notNow'),
        },
        {
          onPress: () => {
            if (Platform.OS !== 'web') {
              void Linking.openSettings().catch(() => undefined);
            }
          },
          text: t('notifications.openSettings'),
        },
      ]);
    },
    [t],
  );

  const showSchedulingError = useCallback(() => {
    Alert.alert(t('notifications.schedulingErrorTitle'), t('notifications.schedulingErrorBody'));
  }, [t]);

  return {
    showPermissionUnavailable,
    showSchedulingError,
  };
}
