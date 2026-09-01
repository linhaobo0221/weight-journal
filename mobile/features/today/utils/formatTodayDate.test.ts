import { describe, expect, it } from 'vitest';

import { APP_LOCALES } from '@/shared/constants/translations';

import { formatTodayCompletionDate } from './formatTodayCompletionDate';
import { formatTodayDate } from './formatTodayDate';

describe('English today date formatting', () => {
  const date = new Date('2026-09-01T12:00:00.000Z');

  it('uses English month, weekday, and completion labels', () => {
    expect(formatTodayDate(date, APP_LOCALES.ENGLISH, 'UTC')).toBe('September 1 · Tuesday');
    expect(formatTodayCompletionDate(date, APP_LOCALES.ENGLISH, 'Complete', 'UTC')).toBe(
      'September 1 · Complete',
    );
  });
});
