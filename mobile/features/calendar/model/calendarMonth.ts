import type { RecordPeriod, WeightRecord } from '@/features/records';
import { localMonthRange, offsetDate } from '@/shared/utils/localDate';

export type CalendarEntry = { date: string; grams: number; difference: number | null };
export type CalendarPeriod = {
  entries: CalendarEntry[];
  high: CalendarEntry | null;
  low: CalendarEntry | null;
  change: number | null;
};
export type CalendarMonth = {
  month: string;
  weeks: string[][];
  periods: Record<RecordPeriod, CalendarPeriod>;
};

/** The bounds reflect the four-digit date-key contract, not a product history limit. */
export function offsetMonth(month: string, direction: -1 | 1): string | null {
  const date = new Date(`${month}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + direction);
  if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) return null;
  return date.toISOString().slice(0, 7);
}

export function buildCalendarMonth(month: string, records: WeightRecord[]): CalendarMonth {
  const { start, end } = localMonthRange(`${month}-01`);
  const leading = (new Date(`${start}T12:00:00Z`).getUTCDay() + 6) % 7;
  const firstCell = offsetDate(start, -leading);
  const weekCount = Math.ceil((leading + Number(end.slice(8))) / 7);
  const weeks = Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => offsetDate(firstCell, week * 7 + day)),
  );
  const periodData = (period: RecordPeriod): CalendarPeriod => {
    const ordered = records
      .filter((record) => record.period === period && record.date <= end)
      .sort((a, b) => a.date.localeCompare(b.date));
    const entries: CalendarEntry[] = [];
    let previous: WeightRecord | null = null;
    let high: CalendarEntry | null = null;
    let low: CalendarEntry | null = null;
    for (const record of ordered) {
      if (record.date >= start) {
        const entry = {
          date: record.date,
          grams: record.grams,
          difference: previous ? record.grams - previous.grams : null,
        };
        entries.push(entry);
        if (!high || entry.grams > high.grams) high = entry;
        if (!low || entry.grams < low.grams) low = entry;
      }
      previous = record;
    }
    const first = entries[0];
    const last = entries.at(-1);
    return { entries, high, low, change: first && last ? last.grams - first.grams : null };
  };
  return {
    month,
    weeks,
    periods: { morning: periodData('morning'), evening: periodData('evening') },
  };
}

export function selectRecordedDate(
  month: CalendarMonth,
  period: RecordPeriod,
  preferred: string | null,
): string | null {
  const entries = month.periods[period].entries;
  return entries.some((entry) => entry.date === preferred)
    ? preferred
    : (entries.at(-1)?.date ?? null);
}
