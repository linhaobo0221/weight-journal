import { describe, expect, it } from 'vitest';

import { APP_LOCALES } from '@/shared/constants/translations';

import {
  formatHistoryDetailTitle,
  formatHistoryListDate,
  getHistoryWeekdayLabels,
} from './historyDates';

describe('English history date formatting', () => {
  it('uses English date, weekday, and detail-title formats', () => {
    expect(formatHistoryListDate('2026-08-31', APP_LOCALES.ENGLISH)).toBe('August 31 (Mon)');
    expect(formatHistoryDetailTitle('2026-08-31', APP_LOCALES.ENGLISH)).toBe('August 31 Entries');
    expect(getHistoryWeekdayLabels(APP_LOCALES.ENGLISH)).toEqual([
      'Sun',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ]);
  });
});
