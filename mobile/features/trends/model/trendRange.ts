import { isLocalDateKey, offsetDate } from '@/shared/utils/localDate';

export type TrendRanges = {
  week: DateRange;
  month: DateRange;
  previousWeek: DateRange;
  previousMonth: DateRange;
  query: DateRange;
};

export type TrendPeriod = 'week' | 'month';

// start / end 均为包含端点的当地日历日标签 YYYY-MM-DD，不是测量时间戳。
export type DateRange = { start: string; end: string };

/** 列出范围内每一天，包括没有体重记录的日期，作为两条曲线共用的横轴。 */
export function listDates(range: DateRange): string[] {
  const dates: string[] = [];

  for (let day = range.start; day <= range.end; day = offsetDate(day, 1)) {
    dates.push(day);
  }

  return dates;
}

/**
 * 找到选中日的同期比较日期：周视图减七个日历日，月视图取上个月相同日号。
 * 月比较不能直接用 Date.setMonth 对原日期减一，否则 3 月 31 日可能溢出回三月。
 * 这里先定位上个月，再拼接日号并验证；上月没有该日时返回 null，交给 UI 显示“—”。
 * 返回合法日期也不代表当天有记录，记录缺失由 trendSnapshot 独立判断。
 */
export function trendComparisonDate(date: string, period: TrendPeriod): string | null {
  if (period === 'week') {
    return offsetDate(date, -7);
  }

  const previousMonthEnd = offsetDate(`${date.slice(0, 7)}-01`, -1);
  const comparison = `${previousMonthEnd.slice(0, 7)}-${date.slice(8)}`;

  return isLocalDateKey(comparison) ? comparison : null;
}

/**
 * 计算完整本周、本月及各自上一周期，同时给出一次读取所需的总范围。
 * today 在真实模式来自设备当地日期，在 mock 模式来自场景固定预览日期。
 * UTC 中午仅用来安全地做日历运算，避免夏令时影响天数，不改变记录的当地日期归属。
 */
export function trendRanges(today: string): TrendRanges {
  if (!isLocalDateKey(today)) {
    throw new Error('INVALID_TREND_DATE');
  }

  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
  // JS 的周日是 0；换算成周一为 0 后向前偏移，周起点可能落在上个月或上一年。
  const weekStart = offsetDate(today, -((weekday + 6) % 7));
  const monthStart = `${today.slice(0, 7)}-01`;
  const nextMonth = new Date(`${monthStart}T12:00:00Z`);

  // 从月初推进到下月 1 日再减一天，自动覆盖大小月和平年 / 闰年二月。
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

    // 一次读齐当前图表和同期比较所需的记录，周月切换及选日无需再次查询。
    // 横轴展示完整周期，所以结束日可能晚于今天；缺少记录的未来日期保持空值。
    query: {
      start: previousWeek.start < previousMonth.start ? previousWeek.start : previousMonth.start,
      end: week.end > month.end ? week.end : month.end,
    },
  };
}
