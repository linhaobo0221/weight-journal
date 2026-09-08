import type { WeightRecord } from '@/features/records';
import { localMonthRange, monthWeeks } from '@/shared/utils/localDate';

export type HistoryDay = {
  date: string;
  morning: WeightRecord | null;
  evening: WeightRecord | null;
};

export type HistoryMode = 'list' | 'calendar';

export type HistorySelection = {
  data: ReturnType<typeof buildHistoryMonth>;
  mode: HistoryMode;
  date: string | null;
};

/** One month snapshot supplies both viewing modes and all four summary values. */
export function buildHistoryMonth(month: string, records: WeightRecord[]) {
  const ordered = records
    .filter((record) => record.date.startsWith(`${month}-`))
    .sort((a, b) => a.date.localeCompare(b.date) || a.period.localeCompare(b.period));

  const days = new Map<string, HistoryDay>();
  let high: WeightRecord | null = null;
  let low: WeightRecord | null = null;

  for (const record of ordered) {
    const day = days.get(record.date) ?? { date: record.date, morning: null, evening: null };

    day[record.period] = record;
    days.set(record.date, day);

    if (!high || record.grams > high.grams) high = record;

    if (!low || record.grams < low.grams) low = record;
  }

  const morning = ordered.filter((record) => record.period === 'morning');
  const first = morning[0];
  const last = morning.at(-1);

  return {
    month,
    days: [...days.values()],
    weeks: monthWeeks(month),
    high,
    low,
    morningChange: first && last ? last.grams - first.grams : null,
  };
}

export function selectHistoryDate(
  data: ReturnType<typeof buildHistoryMonth>,
  preferred: string | null,
  today: string,
): string | null {
  if (data.month > today.slice(0, 7)) return null;

  if (preferred?.startsWith(`${data.month}-`) && preferred <= today) return preferred;

  if (data.month === today.slice(0, 7)) return today;

  return data.days.at(-1)?.date ?? localMonthRange(`${data.month}-01`).end;
}
