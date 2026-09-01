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
  });
});
