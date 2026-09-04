import { describe, expect, it } from 'vitest';

import {
  formatDisplayDate,
  formatDisplayDateKey,
  formatDisplayDateTime,
  formatDisplayMonth,
} from './formatDisplayDate';

describe('numeric slash date display', () => {
  it.each([
    ['zh-CN', '2026/09/03', '2026/09'],
    ['ja', '2026/09/03', '2026/09'],
    ['en', '09/03/2026', '09/2026'],
  ] as const)('uses padded numeric dates and months for %s', (locale, date, month) => {
    expect(formatDisplayDateKey('2026-09-03', locale)).toBe(date);
    expect(formatDisplayDate(new Date('2026-09-03T01:00:00Z'), locale, 'Asia/Tokyo')).toBe(date);
    expect(formatDisplayMonth({ year: 2026, month: 9 }, locale)).toBe(month);
  });

  it('formats leap days and preserves invalid identifiers instead of inventing a date', () => {
    expect(formatDisplayDateKey('2024-02-29', 'zh-CN')).toBe('2024/02/29');
    expect(formatDisplayDateKey('2024-02-29', 'en')).toBe('02/29/2024');
    expect(formatDisplayDateKey('2025-02-29', 'zh-CN')).toBe('2025-02-29');
    expect(formatDisplayDateKey('not-a-date', 'en')).toBe('not-a-date');
    expect(formatDisplayDateKey('0099-01-02', 'ja')).toBe('0099/01/02');
  });

  it('resolves timestamp dates in the supplied zone, including year boundaries', () => {
    const instant = new Date('2026-01-01T02:30:00Z');
    expect(formatDisplayDate(instant, 'zh-CN', 'Asia/Tokyo')).toBe('2026/01/01');
    expect(formatDisplayDate(instant, 'en', 'America/Los_Angeles')).toBe('12/31/2025');
    expect(formatDisplayDateKey('2026-01-01', 'en')).toBe('01/01/2026');
  });

  it.each([
    ['zh-CN', '2026/09/03 10:00'],
    ['ja', '2026/09/03 10:00'],
    ['en', '09/03/2026 10:00 AM'],
  ] as const)(
    'preserves localized time alongside the numeric %s backup date',
    (locale, expected) => {
      expect(formatDisplayDateTime(new Date('2026-09-03T01:00:00Z'), locale, 'Asia/Tokyo')).toBe(
        expected,
      );
    },
  );

  it('does not silently replace invalid timestamps or explicitly invalid time zones', () => {
    expect(() => formatDisplayDate(new Date('invalid'), 'en', 'UTC')).toThrow(RangeError);
    expect(() => formatDisplayDate(new Date('2026-09-03T01:00:00Z'), 'en', 'Invalid/Zone')).toThrow(
      RangeError,
    );
  });
});
