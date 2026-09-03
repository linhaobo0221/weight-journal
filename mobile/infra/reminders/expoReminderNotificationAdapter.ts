import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { AppReminderPeriod } from '@/infra/app-data/appDataTypes';

import { getReminderNotificationChannelCopy } from './reminderNotificationMessages';
import type {
  ReminderNotificationContent,
  ReminderNotificationLocale,
  ReminderNotificationOpen,
  ReminderNotificationPermissionState,
} from './reminderNotificationTypes';

const REMINDER_NOTIFICATION_CHANNEL_ID = 'weight-record-reminders';
const REMINDER_NOTIFICATION_DATA_KIND = 'weight-journal.daily-reminder';
const REMINDER_NOTIFICATION_IDENTIFIERS: Record<AppReminderPeriod, string> = {
  evening: 'weight-journal.reminder.evening',
  morning: 'weight-journal.reminder.morning',
};

let foregroundHandlerConfigured = false;

function toPermissionState(
  permission: Notifications.NotificationPermissionsStatus,
): ReminderNotificationPermissionState {
  if (Platform.OS === 'ios' && permission.ios) {
    switch (permission.ios.status) {
      case Notifications.IosAuthorizationStatus.AUTHORIZED:
      case Notifications.IosAuthorizationStatus.EPHEMERAL:
      case Notifications.IosAuthorizationStatus.PROVISIONAL:
        return 'granted';
      case Notifications.IosAuthorizationStatus.NOT_DETERMINED:
        return 'undetermined';
      default:
        return 'denied';
    }
  }

  if (permission.granted) {
    return 'granted';
  }

  return permission.status === 'undetermined' ? 'undetermined' : 'denied';
}

function getReminderPeriod(response: Notifications.NotificationResponse): AppReminderPeriod | null {
  if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
    return null;
  }

  const data = response.notification.request.content.data;

  if (!data || data.kind !== REMINDER_NOTIFICATION_DATA_KIND) {
    return null;
  }

  return data.period === 'morning' || data.period === 'evening' ? data.period : null;
}

export function configureReminderNotificationPresentation(): void {
  if (foregroundHandlerConfigured || Platform.OS === 'web') {
    return;
  }

  foregroundHandlerConfigured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      priority: Notifications.AndroidNotificationPriority.DEFAULT,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function configureReminderNotificationChannel(
  locale: ReminderNotificationLocale,
): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  const channelCopy = getReminderNotificationChannelCopy(locale);

  await Notifications.setNotificationChannelAsync(REMINDER_NOTIFICATION_CHANNEL_ID, {
    description: channelCopy.description,
    enableLights: true,
    enableVibrate: true,
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#5F7D6F',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
    name: channelCopy.name,
    showBadge: false,
    // Omit sound to use Android's default; a string is treated as a custom resource filename.
    vibrationPattern: [0, 250],
  });
}

export async function getReminderNotificationPermissionState(
  locale: ReminderNotificationLocale,
): Promise<ReminderNotificationPermissionState> {
  if (Platform.OS === 'web') {
    return 'unavailable';
  }

  await configureReminderNotificationChannel(locale);
  return toPermissionState(await Notifications.getPermissionsAsync());
}

export async function requestReminderNotificationPermission(
  locale: ReminderNotificationLocale,
): Promise<ReminderNotificationPermissionState> {
  const currentPermissionState = await getReminderNotificationPermissionState(locale);

  if (currentPermissionState !== 'undetermined') {
    return currentPermissionState;
  }

  const permission = await Notifications.requestPermissionsAsync({
    android: {},
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: true,
    },
  });

  return toPermissionState(permission);
}

export async function scheduleReminderNotification(input: {
  content: ReminderNotificationContent;
  hour: number;
  minute: number;
  period: AppReminderPeriod;
}): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  const identifier = REMINDER_NOTIFICATION_IDENTIFIERS[input.period];
  await Notifications.cancelScheduledNotificationAsync(identifier);
  await Notifications.scheduleNotificationAsync({
    content: {
      autoDismiss: true,
      body: input.content.body,
      color: '#5F7D6F',
      data: {
        kind: REMINDER_NOTIFICATION_DATA_KIND,
        period: input.period,
      },
      sound: 'default',
      title: input.content.title,
    },
    identifier,
    trigger: {
      ...(Platform.OS === 'android' ? { channelId: REMINDER_NOTIFICATION_CHANNEL_ID } : {}),
      hour: input.hour,
      minute: input.minute,
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
    },
  });
}

export async function cancelReminderNotification(period: AppReminderPeriod): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  await Notifications.cancelScheduledNotificationAsync(REMINDER_NOTIFICATION_IDENTIFIERS[period]);
}

export function consumeInitialReminderNotificationOpen(): ReminderNotificationOpen | null {
  if (Platform.OS === 'web') {
    return null;
  }

  const response = Notifications.getLastNotificationResponse();

  if (!response) {
    return null;
  }

  const period = getReminderPeriod(response);

  if (!period) {
    return null;
  }

  Notifications.clearLastNotificationResponse();
  return { period };
}

export function subscribeToReminderNotificationOpen(
  listener: (notificationOpen: ReminderNotificationOpen) => void,
): () => void {
  if (Platform.OS === 'web') {
    return () => undefined;
  }

  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const period = getReminderPeriod(response);

    if (!period) {
      return;
    }

    Notifications.clearLastNotificationResponse();
    listener({ period });
  });

  return () => subscription.remove();
}
