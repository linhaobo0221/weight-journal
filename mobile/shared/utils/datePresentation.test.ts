import { describe, expect, it } from 'vitest';

import { formatHistoryListDate } from '@/features/history/utils/historyDates';
import { formatTodayCompletionDate } from '@/features/today/utils/formatTodayCompletionDate';
import { formatTodayDate } from '@/features/today/utils/formatTodayDate';
import { getTodayGreetingKey } from '@/features/today/utils/getTodayGreetingKey';
import { createTrendDateContext } from '@/features/trends/utils/createTrendDateContext';
import { formatTrendMonth, formatTrendWeekRange } from '@/features/trends/utils/formatTrendPeriod';

import { formatDeviceTime } from './formatDeviceTime';
import { formatWeightDifference } from './formatWeightDifference';

describe('date and time presentation contracts before refactoring', () => {
  it.each([
    ['zh-CN', '9月3日 · 星期四', '9月3日 · done', '9月3日周四', '8月31日 — 9月6日', '2026年9月'],
    ['ja', '9月3日・木曜日', '9月3日・done', '9月3日(木)', '8月31日〜9月6日', '2026年9月'],
    [
      'en',
      'September 3 · Thursday',
      'September 3 · done',
      'September 3 (Thu)',
      'Aug 31 — Sep 6',
      'September 2026',
    ],
  ] as const)(
    'keeps the current %s date, separators and 24-hour time',
    (locale, today, completed, history, week, month) => {
      const instant = new Date('2026-09-03T01:00:00Z');
      const context = createTrendDateContext('2026-09-03');
      expect(formatTodayDate(instant, locale, 'Asia/Tokyo')).toBe(today);
      expect(formatTodayCompletionDate(instant, locale, 'done', 'Asia/Tokyo')).toBe(completed);
      expect(formatHistoryListDate('2026-09-03', locale)).toBe(history);
      expect(formatTrendWeekRange(context.periods.week.chartDateKeys, locale)).toBe(week);
      expect(formatTrendMonth(context.periods.month.chartDateKeys, locale)).toBe(month);
      expect(formatDeviceTime(instant, locale, 'Asia/Tokyo')).toBe('10:00');
      expect(formatDeviceTime(new Date('2026-09-02T15:00:00Z'), locale, 'Asia/Tokyo')).toBe(
        '00:00',
      );
    },
  );

  it.each([
    [4, 'today.greetingEvening'],
    [5, 'today.greetingEarlyMorning'],
    [8, 'today.greetingEarlyMorning'],
    [9, 'today.greetingMorning'],
    [11, 'today.greetingMorning'],
    [12, 'today.greetingNoon'],
    [13, 'today.greetingNoon'],
    [14, 'today.greetingAfternoon'],
    [17, 'today.greetingAfternoon'],
    [18, 'today.greetingEvening'],
  ] as const)('selects the greeting at hour %s', (hour, expected) => {
    expect(getTodayGreetingKey(new Date(Date.UTC(2026, 8, 3, hour)), 'UTC')).toBe(expected);
  });

  it('documents existing invalid-zone and invalid-comparison behavior without silently changing it', () => {
    const date = new Date('2026-09-03T01:00:00Z');
    expect(formatDeviceTime(date, 'en', 'Invalid/Zone')).toBe(formatDeviceTime(date, 'en'));
    expect(getTodayGreetingKey(date, 'Invalid/Zone')).toBe(getTodayGreetingKey(date));
    expect(() => formatTodayDate(date, 'en', 'Invalid/Zone')).toThrow(RangeError);
    expect(formatWeightDifference('invalid', '61.8', 'kg')).toBe('0.0 kg');
    expect(formatTrendWeekRange([], 'en')).toBe('—');
    expect(formatTrendMonth([], 'en')).toBe('—');
  });
});
