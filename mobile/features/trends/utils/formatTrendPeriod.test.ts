import { describe, expect, it } from 'vitest';

import { getRecordingDateKey, parseRecordingDayStartTime } from '@/infra/app-data/recordingDay';
import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

import { createTrendDateContext } from './createTrendDateContext';
import { formatTrendWeekRange } from './formatTrendPeriod';

// Exercise the date context and formatter used by the actual trend page.
function formatWeekAt(date: Date, locale: AppLocale, timeZone: string): string {
  const key = getRecordingDateKey(date, timeZone, parseRecordingDayStartTime('00:00'));
  return formatTrendWeekRange(createTrendDateContext(key).periods.week.chartDateKeys, locale);
}

describe('formatWeekAt', () => {
  it('keeps a cross-month week to exactly seven calendar days', () => {
    expect(formatWeekAt(new Date('2026-09-01T12:00:00.000Z'), APP_LOCALES.CHINESE, 'UTC')).toBe(
      '2026/08/31 — 2026/09/06',
    );
  });

  it('keeps a cross-year week to exactly seven calendar days', () => {
    expect(formatWeekAt(new Date('2026-01-01T12:00:00.000Z'), APP_LOCALES.CHINESE, 'UTC')).toBe(
      '2025/12/29 — 2026/01/04',
    );
  });

  it('formats the same seven-day range in English', () => {
    expect(formatWeekAt(new Date('2026-09-01T12:00:00.000Z'), APP_LOCALES.ENGLISH, 'UTC')).toBe(
      '08/31/2026 — 09/06/2026',
    );
  });

  it('uses the calendar day in the requested time zone', () => {
    const instant = new Date('2026-09-06T15:00:00.000Z');

    expect(formatWeekAt(instant, APP_LOCALES.CHINESE, 'UTC')).toBe('2026/08/31 — 2026/09/06');
    expect(formatWeekAt(instant, APP_LOCALES.JAPANESE, 'Asia/Tokyo')).toBe(
      '2026/09/07〜2026/09/13',
    );
  });
});
