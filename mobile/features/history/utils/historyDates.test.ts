import { describe, expect, it } from 'vitest';

import { APP_LOCALES } from '@/shared/constants/translations';

import {
  formatHistoryDetailTitle,
  formatHistoryListDate,
  formatHistoryMonth,
  getCalendarMonthCells,
  getCalendarMonthDateKeysAscending,
  getHistoryDateParts,
  getHistoryWeekdayLabels,
  getPreviousHistoryDateKey,
  parseHistoryDateKey,
  shiftCalendarMonth,
} from './historyDates';

describe('history month list order', () => {
  it('returns every calendar day from the first through the end of the month', () => {
    const dateKeys = getCalendarMonthDateKeysAscending({ month: 2, year: 2024 });

    expect(dateKeys).toHaveLength(29);
    expect(dateKeys[0]).toBe('2024-02-01');
    expect(dateKeys[1]).toBe('2024-02-02');
    expect(dateKeys[dateKeys.length - 1]).toBe('2024-02-29');
  });

  it('keeps a six-week Sunday-first grid with only the current month days', () => {
    const cells = getCalendarMonthCells({ month: 2, year: 2024 });
    expect(cells).toHaveLength(42);
    expect(cells.slice(0, 5)).toEqual([null, null, null, null, 1]);
    expect(cells.slice(33)).toEqual(Array(9).fill(null));
    expect(cells.filter((day) => day !== null)).toEqual(
      Array.from({ length: 29 }, (_, i) => i + 1),
    );
    expect(shiftCalendarMonth({ month: 1, year: 2026 }, -1)).toEqual({ month: 12, year: 2025 });
    expect(shiftCalendarMonth({ month: 12, year: 2026 }, 2)).toEqual({ month: 2, year: 2027 });
  });

  it('validates leap dates and preserves the legacy history-only early-year parser', () => {
    expect(parseHistoryDateKey('2024-02-29')).toEqual({ day: 29, month: 2, year: 2024 });
    expect(parseHistoryDateKey('2100-02-29')).toBeNull();
    expect(parseHistoryDateKey('2026-04-31')).toBeNull();
    // History parsing used to accept these, while the persistence boundary rejects them.
    expect(parseHistoryDateKey('0099-01-01')).toEqual({ day: 1, month: 1, year: 99 });
    expect(getPreviousHistoryDateKey('2024-03-01')).toBe('2024-02-29');
    expect(getPreviousHistoryDateKey('invalid')).toBeNull();
  });

  it('reads date parts from the supplied zone and falls back to device time for invalid zones', () => {
    const instant = new Date('2026-01-01T02:00:00Z');
    expect(getHistoryDateParts(instant, 'America/New_York')).toEqual({
      day: 31,
      month: 12,
      year: 2025,
    });
    expect(getHistoryDateParts(instant, 'Asia/Tokyo')).toEqual({ day: 1, month: 1, year: 2026 });
    expect(getHistoryDateParts(instant, 'Invalid/Zone')).toEqual(getHistoryDateParts(instant));
  });
});

describe('English history date formatting', () => {
  it('uses English date, weekday, and detail-title formats', () => {
    expect(formatHistoryListDate('2026-08-31', APP_LOCALES.ENGLISH)).toBe('08/31 (Mon)');
    expect(formatHistoryDetailTitle('2026-08-31', APP_LOCALES.ENGLISH)).toBe('08/31/2026 Entries');
    expect(formatHistoryMonth({ year: 2026, month: 8 }, APP_LOCALES.ENGLISH)).toBe('08/2026');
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

  it('uses year-first slashes for Chinese and Japanese details and months', () => {
    expect(formatHistoryListDate('2026-08-31', APP_LOCALES.CHINESE)).toBe('08/31周一');
    expect(formatHistoryListDate('2026-08-31', APP_LOCALES.JAPANESE)).toBe('08/31(月)');
    expect(formatHistoryDetailTitle('2026-08-31', APP_LOCALES.CHINESE)).toBe('2026/08/31记录');
    expect(formatHistoryDetailTitle('2026-08-31', APP_LOCALES.JAPANESE)).toBe('2026/08/31の記録');
    expect(formatHistoryMonth({ year: 2026, month: 8 }, APP_LOCALES.CHINESE)).toBe('2026/08');
    expect(formatHistoryMonth({ year: 2026, month: 8 }, APP_LOCALES.JAPANESE)).toBe('2026/08');
  });
});
