import { CalendarDay } from '@/shared/utils/calendarDay';

import { TREND_PERIODS, type TrendDateContext, type TrendPeriodDateContext } from '../types';

function createWeekContext(current: CalendarDay): TrendPeriodDateContext {
  const daysSinceMonday = (current.weekday + 6) % 7;
  const start = current.shiftDays(-daysSinceMonday);
  const previousStart = start.shiftDays(-7);
  return {
    chartDateKeys: start.keysThrough(start.shiftDays(6)),
    comparisonCurrentDateKeys: start.keysThrough(current),
    elapsedDateKeys: start.keysThrough(current),
    previousDateKeys: previousStart.keysThrough(previousStart.shiftDays(daysSinceMonday)),
  };
}

function createMonthContext(current: CalendarDay): TrendPeriodDateContext {
  const start = current.monthStart;
  const previousStart = current.monthAtOffset(-1);
  const comparableDayCount = Math.min(current.day, previousStart.daysInMonth);
  return {
    chartDateKeys: start.keysThrough(current.monthEnd),
    comparisonCurrentDateKeys: start.keysThrough(start.shiftDays(comparableDayCount - 1)),
    elapsedDateKeys: start.keysThrough(current),
    previousDateKeys: previousStart.keysThrough(previousStart.shiftDays(comparableDayCount - 1)),
  };
}

export function createTrendDateContext(currentDateKey: string): TrendDateContext {
  const current = CalendarDay.parse(currentDateKey);
  if (!current) throw new Error('Invalid trend date key');
  const week = createWeekContext(current);
  const month = createMonthContext(current);
  return {
    periods: { [TREND_PERIODS.MONTH]: month, [TREND_PERIODS.WEEK]: week },
    queryRange: {
      endDateKey: currentDateKey,
      startDateKey:
        month.previousDateKeys[0] < week.previousDateKeys[0]
          ? month.previousDateKeys[0]
          : week.previousDateKeys[0],
    },
  };
}
