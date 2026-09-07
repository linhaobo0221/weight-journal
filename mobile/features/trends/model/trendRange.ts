import { isLocalDateKey } from '@/shared/utils/localDate';

export type TrendPeriod = 'week' | 'month';
export type DateRange = { start: string; end: string };

/** Stored local date keys are calendar labels; UTC arithmetic avoids DST changing a day. */
export function offsetDate(key: string, days: number): string {
  const date = new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function listDates(range: DateRange): string[] {
  const dates: string[] = [];
  for (let day = range.start; day <= range.end; day = offsetDate(day, 1)) dates.push(day);
  return dates;
}

/** A missing day in the previous month stays missing instead of rolling into another date. */
export function trendComparisonDate(date: string, period: TrendPeriod): string | null {
  if (period === 'week') return offsetDate(date, -7);
  const previousMonthEnd = offsetDate(`${date.slice(0, 7)}-01`, -1);
  const comparison = `${previousMonthEnd.slice(0, 7)}-${date.slice(8)}`;
  return isLocalDateKey(comparison) ? comparison : null;
}

export function trendRanges(today: string) {
  if (!isLocalDateKey(today)) throw new Error('INVALID_TREND_DATE');
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
  const weekStart = offsetDate(today, -((weekday + 6) % 7));
  const monthStart = `${today.slice(0, 7)}-01`;
  const nextMonth = new Date(`${monthStart}T12:00:00Z`);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  const monthEnd = offsetDate(nextMonth.toISOString().slice(0, 10), -1);
  const previousMonthEnd = offsetDate(monthStart, -1);
  const week = { start: weekStart, end: offsetDate(weekStart, 6) };
  const month = { start: monthStart, end: monthEnd };
  const previousWeek = { start: offsetDate(weekStart, -7), end: offsetDate(weekStart, -1) };
  const previousMonth = { start: `${previousMonthEnd.slice(0, 7)}-01`, end: previousMonthEnd };
  return {
    week,
    month,
    previousWeek,
    previousMonth,
    query: {
      start: previousWeek.start < previousMonth.start ? previousWeek.start : previousMonth.start,
      end: week.end > month.end ? week.end : month.end,
    },
  };
}
