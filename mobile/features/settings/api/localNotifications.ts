import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getNotificationChannelAsync,
  getPermissionsAsync,
  IosAuthorizationStatus,
  type NotificationPermissionsStatus,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';
import type {
  NotificationPermission,
  ReminderPeriod,
  UserSettings,
} from '@/features/settings/model/userSettings';
import type { Translations } from '@/shared/i18n/translations';

const channelId = 'weight-record-reminders';

const identifiers: Record<ReminderPeriod, string> = {
  morning: 'daily-weight-morning',
  evening: 'daily-weight-evening',
};

/** Cancel only known app reminders when their source settings are explicitly discarded. */
export async function clearAppReminders(): Promise<void> {
  const reminderIdentifiers = [
    ...Object.values(identifiers),
    'weight-journal.reminder.morning',
    'weight-journal.reminder.evening',
  ];

  const scheduled = await getAllScheduledNotificationsAsync();

  for (const identifier of reminderIdentifiers) {
    if (scheduled.some((request) => request.identifier === identifier)) {
      await cancelScheduledNotificationAsync(identifier);
    }
  }
}

// Only local reminders are presented; no remote token registration is requested.
setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export const unknownPermission: NotificationPermission = {
  authorization: 'unknown',
  allowed: null,
  canAskAgain: null,
  checkedAt: null,
};

function decodePermission(raw: NotificationPermissionsStatus): NotificationPermission {
  let authorization: NotificationPermission['authorization'];

  switch (raw.ios?.status) {
    case IosAuthorizationStatus.NOT_DETERMINED:
      authorization = 'not_determined';

      break;
    case IosAuthorizationStatus.DENIED:
      authorization = 'denied';

      break;
    case IosAuthorizationStatus.AUTHORIZED:
      authorization = 'authorized';

      break;
    case IosAuthorizationStatus.PROVISIONAL:
      authorization = 'provisional';

      break;
    case IosAuthorizationStatus.EPHEMERAL:
      authorization = 'ephemeral';

      break;
    default:
      authorization = raw.granted
        ? 'authorized'
        : raw.status === 'denied'
          ? 'denied'
          : 'not_determined';
  }

  return {
    authorization,
    allowed: ['authorized', 'provisional', 'ephemeral'].includes(authorization),
    canAskAgain: raw.canAskAgain,
    checkedAt: Date.now(),
  };
}

export async function readNotificationPermission(): Promise<NotificationPermission> {
  try {
    const permission = decodePermission(await getPermissionsAsync());

    if (Platform.OS === 'android' && permission.allowed) {
      const channel = await getNotificationChannelAsync(channelId);

      if (channel?.importance === AndroidImportance.NONE) return { ...permission, allowed: false };
    }

    return permission;
  } catch {
    return { ...unknownPermission };
  }
}

async function ensureReminderChannel(name: string): Promise<void> {
  if (Platform.OS !== 'android') return;

  const existing = await getNotificationChannelAsync(channelId);

  if (existing) return;

  await setNotificationChannelAsync(channelId, {
    name,
    importance: AndroidImportance.DEFAULT,
    sound: null,
    enableVibrate: false,
    showBadge: false,
  });
}

/** Called only from the final screen's explicit allow action, never from startup. */
export async function requestNotificationPermission(
  channelName: string,
): Promise<NotificationPermission> {
  try {
    await ensureReminderChannel(channelName);

    const current = await readNotificationPermission();

    if (current.authorization === 'authorized' || current.canAskAgain === false) return current;

    await requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: false, allowBadge: false },
    });
  } catch {
    // A native request error must not block saving the wizard or be recorded as a denial.
  }

  return readNotificationPermission();
}

/** Stable identifiers make interrupted reconciliation replaceable without duplicate reminders. */
export async function applyLocalReminders(
  settings: UserSettings,
  permission: NotificationPermission,
  copy: Translations,
): Promise<void> {
  // An unknown observation must not erase working schedules as though permission was denied.
  if (permission.allowed === null) throw new Error('NOTIFICATION_PERMISSION_UNAVAILABLE');

  if (permission.allowed) await ensureReminderChannel(copy.reminder.title);

  const scheduled = await getAllScheduledNotificationsAsync();

  for (const period of ['morning', 'evening'] as const) {
    const identifier = identifiers[period];
    const preference = settings.reminders[period];
    const existing = scheduled.find((request) => request.identifier === identifier);

    if (!permission.allowed || !preference.enabled) {
      if (existing) await cancelScheduledNotificationAsync(identifier);

      continue;
    }

    const content = copy.notification[period];
    const timeZoneOffset = new Date().getTimezoneOffset();

    if (
      existing?.content.data?.minuteOfDay === preference.minuteOfDay &&
      existing.content.data.timeZoneOffset === timeZoneOffset &&
      existing.content.title === content.title &&
      existing.content.body === content.body
    )
      continue;

    if (existing) await cancelScheduledNotificationAsync(identifier);

    await scheduleNotificationAsync({
      identifier,

      content: {
        title: content.title,
        body: content.body,
        sound: false,

        data: { minuteOfDay: preference.minuteOfDay, timeZoneOffset },
      },

      trigger: {
        type: SchedulableTriggerInputTypes.DAILY,
        channelId,
        hour: Math.floor(preference.minuteOfDay / 60),
        minute: preference.minuteOfDay % 60,
      },
    });
  }
}
