import { describe, expect, it } from 'vitest';

import {
  getReminderNotificationChannelCopy,
  getReminderNotificationContent,
} from './reminderNotificationMessages';

describe('reminderNotificationMessages', () => {
  it('provides English copy for morning and evening reminders', () => {
    expect(getReminderNotificationContent('en', 'morning')).toEqual({
      body: 'Good morning. Take a few seconds to log your morning weight.',
      title: 'Morning Weight',
    });
    expect(getReminderNotificationContent('en', 'evening')).toEqual({
      body: 'Take a moment to log your evening weight and review your day.',
      title: 'Evening Weight',
    });
    expect(getReminderNotificationChannelCopy('en')).toEqual({
      description: 'Reminders to log your morning and evening weight at your chosen times',
      name: 'Weight Log Reminders',
    });
  });
});
