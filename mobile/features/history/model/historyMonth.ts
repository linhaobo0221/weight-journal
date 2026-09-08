import type { WeightRecord } from '@/features/records';
import { localMonthRange, monthWeeks } from '@/shared/utils/localDate';

/** 月快照仅包含实际记录；晨重变化为本月最后一条减第一条晨重，单位为克。 */
export type HistoryMonth = {
  month: string;
  days: HistoryDay[];
  weeks: string[][];
  high: WeightRecord | null;
  low: WeightRecord | null;
  morningChange: number | null;
};

export type HistoryDay = {
  date: string;
  morning: WeightRecord | null;
  evening: WeightRecord | null;
};

export type HistoryMode = 'list' | 'calendar';

export type HistorySelection = {
  data: HistoryMonth;
  mode: HistoryMode;
  date: string | null;
};

/** 同一份月快照同时提供列表、日历及四项统计，避免读取口径不同。 */
export function buildHistoryMonth(month: string, records: readonly WeightRecord[]): HistoryMonth {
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

    if (!high || record.grams > high.grams) {
      high = record;
    }

    if (!low || record.grams < low.grams) {
      low = record;
    }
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
  data: HistoryMonth,
  preferred: string | null,
  today: string,
): string | null {
  if (data.month > today.slice(0, 7)) {
    return null;
  }

  if (preferred?.startsWith(`${data.month}-`) && preferred <= today) {
    return preferred;
  }

  if (data.month === today.slice(0, 7)) {
    return today;
  }

  return data.days.at(-1)?.date ?? localMonthRange(`${data.month}-01`).end;
}
