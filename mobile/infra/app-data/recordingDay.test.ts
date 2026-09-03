import { describe, expect, it } from 'vitest';

import {
  getMillisecondsUntilNextMinute,
  getPreviousRecordingDateKey,
  getRecordingDateKey,
  isRecordingDateKey,
  parseRecordingDayStartTime,
} from './recordingDay';

describe('recording day rules', () => {
  it('uses a valid HH:mm cutoff and falls back to midnight for invalid values', () => {
    expect(parseRecordingDayStartTime('04:30')).toEqual({
      hour: 4,
      minute: 30,
      totalMinutes: 270,
    });
    expect(parseRecordingDayStartTime(' 04:30 ')).toEqual({
      hour: 4,
      minute: 30,
      totalMinutes: 270,
    });
    expect(parseRecordingDayStartTime('24:00')).toEqual({
      hour: 0,
      minute: 0,
      totalMinutes: 0,
    });
    expect(parseRecordingDayStartTime('4:30')).toEqual({
      hour: 0,
      minute: 0,
      totalMinutes: 0,
    });
  });

  it('starts a new recording day at device-local midnight', () => {
    const midnight = parseRecordingDayStartTime('00:00');

    expect(getRecordingDateKey(new Date('2026-09-01T14:59:59.999Z'), 'Asia/Tokyo', midnight)).toBe(
      '2026-09-01',
    );
    expect(getRecordingDateKey(new Date('2026-09-01T15:00:00.000Z'), 'Asia/Tokyo', midnight)).toBe(
      '2026-09-02',
    );
  });

  it('uses the supplied device time zone instead of the app language or UTC date', () => {
    const instant = new Date('2026-09-02T02:00:00.000Z');

    expect(getRecordingDateKey(instant, 'Asia/Tokyo')).toBe('2026-09-02');
    expect(getRecordingDateKey(instant, 'America/New_York')).toBe('2026-09-01');
  });

  it('uses a non-midnight development cutoff to simulate the next local midnight', () => {
    const cutoff = parseRecordingDayStartTime('22:39');

    expect(getRecordingDateKey(new Date('2026-09-01T13:38:59.999Z'), 'Asia/Tokyo', cutoff)).toBe(
      '2026-09-01',
    );
    expect(getRecordingDateKey(new Date('2026-09-01T13:39:00.000Z'), 'Asia/Tokyo', cutoff)).toBe(
      '2026-09-02',
    );
    expect(getRecordingDateKey(new Date('2026-12-31T13:39:00.000Z'), 'Asia/Tokyo', cutoff)).toBe(
      '2027-01-01',
    );
  });

  it('validates and moves between calendar date keys', () => {
    expect(isRecordingDateKey('2024-02-29')).toBe(true);
    expect(isRecordingDateKey('2025-02-29')).toBe(false);
    expect(getPreviousRecordingDateKey('2026-01-01')).toBe('2025-12-31');
    expect(getPreviousRecordingDateKey('invalid')).toBeNull();
  });

  it('schedules the next clock refresh just after the minute boundary', () => {
    expect(getMillisecondsUntilNextMinute(new Date('2026-09-01T00:00:30.250Z'))).toBe(29_775);
    expect(getMillisecondsUntilNextMinute(new Date('2026-09-01T00:00:00.000Z'))).toBe(60_025);
    expect(getMillisecondsUntilNextMinute(new Date('2026-09-01T00:00:59.999Z'))).toBe(26);
  });

  it.each([
    ['2024-03-01', '2024-02-29'],
    ['2025-03-01', '2025-02-28'],
    ['2000-03-01', '2000-02-29'],
    ['2100-03-01', '2100-02-28'],
    ['2026-01-01', '2025-12-31'],
  ])('finds the exact previous day for %s', (date, expected) => {
    expect(getPreviousRecordingDateKey(date)).toBe(expected);
  });

  it.each([
    '0000-01-01',
    '0099-01-01',
    '2026-00-01',
    '2026-13-01',
    '2026-04-31',
    '2026-1-01',
    ' 2026-01-01 ',
  ])('retains the persisted date-key acceptance boundary for %s', (date) =>
    expect(isRecordingDateKey(date)).toBe(false),
  );

  it('does not shift the day during the skipped or repeated daylight-saving hour', () => {
    const midnight = parseRecordingDayStartTime('00:00');
    for (const instant of ['2026-03-08T06:59:59Z', '2026-03-08T07:00:00Z']) {
      expect(getRecordingDateKey(new Date(instant), 'America/New_York', midnight)).toBe(
        '2026-03-08',
      );
    }
    for (const instant of ['2026-11-01T05:30:00Z', '2026-11-01T06:30:00Z']) {
      expect(getRecordingDateKey(new Date(instant), 'America/New_York', midnight)).toBe(
        '2026-11-01',
      );
    }
    const instant = new Date('2026-01-01T10:00:00Z');
    expect(getRecordingDateKey(instant, 'Pacific/Kiritimati', midnight)).toBe('2026-01-02');
    expect(getRecordingDateKey(instant, 'Pacific/Pago_Pago', midnight)).toBe('2025-12-31');
  });

  it('uses the device zone fallback when a supplied zone is invalid', () => {
    const date = new Date('2026-09-03T23:30:00Z');
    expect(getRecordingDateKey(date, 'Invalid/Zone')).toBe(getRecordingDateKey(date, null));
  });
});
