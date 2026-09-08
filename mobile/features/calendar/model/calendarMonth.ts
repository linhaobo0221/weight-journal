import type { RecordPeriod, WeightRecord } from '@/features/records';
import { localMonthRange, monthWeeks } from '@/shared/utils/localDate';

type BuildCalendarPeriodInput = {
  records: readonly WeightRecord[];
  start: string;
  end: string;
  period: RecordPeriod;
};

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

function buildCalendarPeriod({
  records,
  start,
  end,
  period,
}: BuildCalendarPeriodInput): CalendarPeriod {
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

      if (!high || entry.grams > high.grams) {
        high = entry;
      }

      if (!low || entry.grams < low.grams) {
        low = entry;
      }
    }

    previous = record;
  }

  const first = entries[0];
  const last = entries.at(-1);

  return { entries, high, low, change: first && last ? last.grams - first.grams : null };
}

export function buildCalendarMonth(month: string, records: readonly WeightRecord[]): CalendarMonth {
  const { start, end } = localMonthRange(`${month}-01`);
  const weeks = monthWeeks(month);

  return {
    month,
    weeks,

    periods: {
      morning: buildCalendarPeriod({ records, start, end, period: 'morning' }),
      evening: buildCalendarPeriod({ records, start, end, period: 'evening' }),
    },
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
