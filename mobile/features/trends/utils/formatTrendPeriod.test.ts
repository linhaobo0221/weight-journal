import { describe, expect, it } from 'vitest';

import { APP_LOCALES } from '@/shared/constants/translations';

import { formatCurrentWeekRange } from './formatTrendPeriod';

describe('formatCurrentWeekRange', () => {
  it('keeps a cross-month week to exactly seven calendar days', () => {
    expect(
      formatCurrentWeekRange(new Date('2026-09-01T12:00:00.000Z'), APP_LOCALES.CHINESE, 'UTC'),
    ).toBe('8月31日 — 9月6日');
  });

  it('keeps a cross-year week to exactly seven calendar days', () => {
    expect(
      formatCurrentWeekRange(new Date('2026-01-01T12:00:00.000Z'), APP_LOCALES.CHINESE, 'UTC'),
    ).toBe('12月29日 — 1月4日');
  });

  it('formats the same seven-day range in English', () => {
    expect(
      formatCurrentWeekRange(new Date('2026-09-01T12:00:00.000Z'), APP_LOCALES.ENGLISH, 'UTC'),
    ).toBe('Aug 31 — Sep 6');
  });

  it('uses the calendar day in the requested time zone', () => {
    const instant = new Date('2026-09-06T15:00:00.000Z');

    expect(formatCurrentWeekRange(instant, APP_LOCALES.CHINESE, 'UTC')).toBe('8月31日 — 9月6日');
    expect(formatCurrentWeekRange(instant, APP_LOCALES.JAPANESE, 'Asia/Tokyo')).toBe(
      '9月7日〜9月13日',
    );
  });
});
