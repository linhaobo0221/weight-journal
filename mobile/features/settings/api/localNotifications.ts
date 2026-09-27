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

// 这里只展示本地提醒，不注册远程通知 token。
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
      if (raw.granted) {
        authorization = 'authorized';
      } else if (raw.status === 'denied') {
        authorization = 'denied';
      } else {
        authorization = 'not_determined';
      }
  }

  return {
    authorization,
    allowed: ['authorized', 'provisional', 'ephemeral'].includes(authorization),
    canAskAgain: raw.canAskAgain,
    checkedAt: Date.now(),
  };
}

async function ensureReminderChannel(name: string): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  const existing = await getNotificationChannelAsync(channelId);

  if (existing) {
    return;
  }

  await setNotificationChannelAsync(channelId, {
    name,
    importance: AndroidImportance.DEFAULT,
    sound: null,
    enableVibrate: false,
    showBadge: false,
  });
}

/** 仅在源设置获准清理时撤销已知 App 提醒，不清空其他通知安排。 */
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

export async function readNotificationPermission(): Promise<NotificationPermission> {
  try {
    const permission = decodePermission(await getPermissionsAsync());

    if (Platform.OS === 'android' && permission.allowed) {
      const channel = await getNotificationChannelAsync(channelId);

      if (channel?.importance === AndroidImportance.NONE) {
        return { ...permission, allowed: false };
      }
    }

    return permission;
  } catch {
    return { ...unknownPermission };
  }
}

/** 仅由引导页允许或设置页开启通知的明确动作调用，启动时不请求权限。 */
export async function requestNotificationPermission(
  channelName: string,
): Promise<NotificationPermission> {
  try {
    await ensureReminderChannel(channelName);

    const current = await readNotificationPermission();

    if (current.authorization === 'authorized' || current.canAskAgain === false) {
      return current;
    }

    await requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: false, allowBadge: false },
    });
  } catch {
    // 原生权限请求失败不能阻止保存引导，也不能记录成用户拒绝。
  }

  return readNotificationPermission();
}

/** 稳定标识使中断后的协调可重试替换，避免重复安排提醒。 */
export async function applyLocalReminders(
  settings: Readonly<UserSettings>,
  permission: Readonly<NotificationPermission>,
  copy: Readonly<Translations>,
): Promise<void> {
  const scheduled = await getAllScheduledNotificationsAsync();

  const enabledPeriods = (['morning', 'evening'] as const).filter(
    (period) => settings.reminders[period].enabled,
  );

  // 先处理明确关闭的时段，避免另一时段安排失败阻止撤销；未知权限不能当成拒绝。
  for (const period of ['morning', 'evening'] as const) {
    const identifier = identifiers[period];
    const preference = settings.reminders[period];
    const existing = scheduled.find((request) => request.identifier === identifier);

    if (existing && (permission.allowed === false || !preference.enabled)) {
      await cancelScheduledNotificationAsync(identifier);
    }
  }

  if (permission.allowed === null && enabledPeriods.length > 0) {
    throw new Error('NOTIFICATION_PERMISSION_UNAVAILABLE');
  }

  if (!permission.allowed || enabledPeriods.length === 0) {
    return;
  }

  await ensureReminderChannel(copy.reminder.title);

  for (const period of enabledPeriods) {
    const identifier = identifiers[period];
    const preference = settings.reminders[period];
    const existing = scheduled.find((request) => request.identifier === identifier);

    const content = copy.notification[period];
    const timeZoneOffset = new Date().getTimezoneOffset();

    if (
      existing?.content.data?.minuteOfDay === preference.minuteOfDay &&
      existing.content.data.timeZoneOffset === timeZoneOffset &&
      existing.content.title === content.title &&
      existing.content.body === content.body
    ) {
      continue;
    }

    if (existing) {
      await cancelScheduledNotificationAsync(identifier);
    }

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
