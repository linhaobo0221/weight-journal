import { describe, expect, it } from 'vitest';

import {
  getReminderNotificationChannelCopy,
  getReminderNotificationContent,
} from './reminderNotificationMessages';

describe('reminderNotificationMessages', () => {
  it('provides English copy for morning and evening reminders', () => {
    expect(getReminderNotificationContent('en', 'morning')).toEqual({
      body: 'Good morning. Take a moment to log your morning weight.',
      title: 'Morning Weight',
    });
    expect(getReminderNotificationContent('en', 'evening')).toEqual({
      body: "Take a moment to log your evening weight and see today's change.",
      title: 'Evening Weight',
    });
    expect(getReminderNotificationChannelCopy('en')).toEqual({
      description: 'Reminders to log your morning and evening weight at the times you choose',
      name: 'Weight Log Reminders',
    });
  });

  it('provides natural Japanese copy for morning and evening reminders', () => {
    expect(getReminderNotificationContent('ja', 'morning')).toEqual({
      body: 'おはようございます。朝の体重を記録しましょう。',
      title: '朝の体重記録',
    });
    expect(getReminderNotificationContent('ja', 'evening')).toEqual({
      body: '今日もおつかれさまでした。夜の体重を記録しましょう。',
      title: '夜の体重記録',
    });
    expect(getReminderNotificationChannelCopy('ja')).toEqual({
      description: '設定した時刻に、朝と夜の体重を記録するよう通知します',
      name: '体重記録リマインダー',
    });
  });
});
