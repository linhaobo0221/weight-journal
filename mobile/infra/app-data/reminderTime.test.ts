import { describe, expect, it } from 'vitest';

import { formatReminderTime, normalizeReminderTime, parseReminderTime } from './reminderTime';

describe('reminder time boundary', () => {
  it('round-trips all 1440 valid minute choices', () => {
    for (let hour = 0; hour < 24; hour += 1) {
      for (let minute = 0; minute < 60; minute += 1) {
        const text = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        expect(formatReminderTime({ hour, minute })).toBe(text);
        expect(parseReminderTime(text)).toEqual({ hour, minute });
      }
    }
    expect(normalizeReminderTime(' 07:05 ')).toBe('07:05');
  });

  it.each(['', '7:00', '07:0', '24:00', '00:60', '-1:30', '12:00:00', ' 07:00 ', '０７:００'])(
    'rejects noncanonical time %s',
    (time) => expect(() => parseReminderTime(time)).toThrow('Invalid reminder time'),
  );

  it('rejects fractional, nonfinite, and out-of-range picker values', () => {
    for (const hour of [-1, 24, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => formatReminderTime({ hour, minute: 0 })).toThrow('Invalid reminder hour');
    }
    for (const minute of [-1, 60, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => formatReminderTime({ hour: 0, minute })).toThrow('Invalid reminder minute');
    }
  });
});
