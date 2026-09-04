import { afterEach, describe, expect, it, vi } from 'vitest';

import { APP_LOCALES } from '@/shared/constants/translations';

import { formatTodayCompletionDate } from './formatTodayCompletionDate';
import { formatTodayDate } from './formatTodayDate';

afterEach(() => vi.restoreAllMocks());

describe('localized today date formatting', () => {
  const date = new Date('2026-09-01T12:00:00.000Z');

  it('uses a numeric US date with English weekday and completion labels', () => {
    expect(formatTodayDate(date, APP_LOCALES.ENGLISH, 'UTC')).toBe('09/01/2026 · Tuesday');
    expect(formatTodayCompletionDate(date, APP_LOCALES.ENGLISH, 'Complete', 'UTC')).toBe(
      '09/01/2026 · Complete',
    );
  });

  it('keeps Chinese dates in Chinese when Android only recognizes the explicit script', () => {
    const DateTimeFormat = Intl.DateTimeFormat;
    // biome-ignore lint/complexity/useArrowFunction: The production formatter calls this mock with new.
    vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(function (locales, options) {
      return new DateTimeFormat(locales === 'zh-CN' ? 'en-US' : locales, options);
    });

    expect(formatTodayDate(date, APP_LOCALES.CHINESE, 'UTC')).toBe('2026/09/01 · 星期二');
    expect(formatTodayCompletionDate(date, APP_LOCALES.CHINESE, '已完成', 'UTC')).toBe(
      '2026/09/01 · 已完成',
    );
    expect(formatTodayDate(date, APP_LOCALES.JAPANESE, 'UTC')).toBe('2026/09/01・火曜日');
  });

  it('preserves the device calendar date when changing the display language', () => {
    const nearMidnight = new Date('2026-09-01T23:30:00.000Z');
    expect(formatTodayDate(nearMidnight, APP_LOCALES.CHINESE, 'Asia/Tokyo')).toBe(
      '2026/09/02 · 星期三',
    );
    expect(formatTodayDate(nearMidnight, APP_LOCALES.ENGLISH, 'America/Los_Angeles')).toBe(
      '09/01/2026 · Tuesday',
    );
  });
});
