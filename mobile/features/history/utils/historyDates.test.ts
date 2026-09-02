import { describe, expect, it } from 'vitest';

import { APP_LOCALES } from '@/shared/constants/translations';

import {
  formatHistoryDetailTitle,
  formatHistoryListDate,
  getCalendarMonthDateKeysAscending,
  getHistoryWeekdayLabels,
} from './historyDates';

describe('history month list order', () => {
  it('returns every calendar day from the first through the end of the month', () => {
    const dateKeys = getCalendarMonthDateKeysAscending({ month: 2, year: 2024 });

    expect(dateKeys).toHaveLength(29);
    expect(dateKeys[0]).toBe('2024-02-01');
    expect(dateKeys[1]).toBe('2024-02-02');
    expect(dateKeys[dateKeys.length - 1]).toBe('2024-02-29');
  });
});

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
