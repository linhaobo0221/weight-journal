import type { AppReminderPeriod } from '@/infra/app-data/appDataTypes';

import type {
  ReminderNotificationContent,
  ReminderNotificationLocale,
} from './reminderNotificationTypes';

type ReminderNotificationCopy = {
  channelDescription: string;
  channelName: string;
  messages: Record<AppReminderPeriod, ReminderNotificationContent>;
};

const COPY: Record<ReminderNotificationLocale, ReminderNotificationCopy> = {
  en: {
    channelDescription: 'Reminders to log your morning and evening weight at the times you choose',
    channelName: 'Weight Log Reminders',
    messages: {
      evening: {
        body: "Take a moment to log your evening weight and see today's change.",
        title: 'Evening Weight',
      },
      morning: {
        body: 'Good morning. Take a moment to log your morning weight.',
        title: 'Morning Weight',
      },
    },
  },
  ja: {
    channelDescription: '設定した時刻に、朝と夜の体重を記録するよう通知します',
    channelName: '体重記録リマインダー',
    messages: {
      evening: {
        body: '今日もおつかれさまでした。夜の体重を記録しましょう。',
        title: '夜の体重記録',
      },
      morning: {
        body: 'おはようございます。朝の体重を記録しましょう。',
        title: '朝の体重記録',
      },
    },
  },
  'zh-CN': {
    channelDescription: '在设定时间提醒记录晨间和晚间体重',
    channelName: '体重记录提醒',
    messages: {
      evening: {
        body: '今天辛苦了，记录一下晚重，看看早晚变化吧。',
        title: '晚间体重记录',
      },
      morning: {
        body: '早上好，花几秒记录一下今天的晨重吧。',
        title: '晨间体重记录',
      },
    },
  },
};

export function getReminderNotificationContent(
  locale: ReminderNotificationLocale,
  period: AppReminderPeriod,
): ReminderNotificationContent {
  return COPY[locale].messages[period];
}

export function getReminderNotificationChannelCopy(locale: ReminderNotificationLocale) {
  return {
    description: COPY[locale].channelDescription,
    name: COPY[locale].channelName,
  };
}
