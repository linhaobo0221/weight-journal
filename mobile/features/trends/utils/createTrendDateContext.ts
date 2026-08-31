import { isRecordingDateKey } from '@/infra/app-data/recordingDay';

import { TREND_PERIODS, type TrendDateContext, type TrendPeriodDateContext } from '../types';

type DateParts = {
  day: number;
  month: number;
  year: number;
};

function parseDateKey(dateKey: string): DateParts {
  if (!isRecordingDateKey(dateKey)) {
    throw new Error('Invalid trend date key');
  }

  const [year, month, day] = dateKey.split('-').map(Number);
  return { day, month, year };
}

function createDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(
    date.getUTCDate(),
  ).padStart(2, '0')}`;
}

function createCalendarDate({ day, month, year }: DateParts): Date {
  return new Date(Date.UTC(year, month - 1, day, 12));
}

function shiftDateKey(dateKey: string, dayOffset: number): string {
  const date = createCalendarDate(parseDateKey(dateKey));
  date.setUTCDate(date.getUTCDate() + dayOffset);
  return createDateKey(date);
}

function getMonthDayCount(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0, 12)).getUTCDate();
}

function getMonthStartDateKey(year: number, month: number): string {
  return createDateKey(new Date(Date.UTC(year, month - 1, 1, 12)));
}

function getMonthEndDateKey(year: number, month: number): string {
  return createDateKey(new Date(Date.UTC(year, month - 1, getMonthDayCount(year, month), 12)));
}

function listDateKeys(startDateKey: string, endDateKey: string): readonly string[] {
  const keys: string[] = [];
  let currentDateKey = startDateKey;

  while (currentDateKey <= endDateKey) {
    keys.push(currentDateKey);
    currentDateKey = shiftDateKey(currentDateKey, 1);
  }

  return keys;
}

function createWeekContext(currentDateKey: string): TrendPeriodDateContext {
  const currentDate = createCalendarDate(parseDateKey(currentDateKey));
  const daysSinceMonday = (currentDate.getUTCDay() + 6) % 7;
  const weekStartDateKey = shiftDateKey(currentDateKey, -daysSinceMonday);
  const weekEndDateKey = shiftDateKey(weekStartDateKey, 6);
  const previousWeekStartDateKey = shiftDateKey(weekStartDateKey, -7);
  const previousComparableEndDateKey = shiftDateKey(previousWeekStartDateKey, daysSinceMonday);

  return {
    chartDateKeys: listDateKeys(weekStartDateKey, weekEndDateKey),
    comparisonCurrentDateKeys: listDateKeys(weekStartDateKey, currentDateKey),
    elapsedDateKeys: listDateKeys(weekStartDateKey, currentDateKey),
    previousDateKeys: listDateKeys(previousWeekStartDateKey, previousComparableEndDateKey),
  };
}

function createMonthContext(currentDateKey: string): TrendPeriodDateContext {
  const { day, month, year } = parseDateKey(currentDateKey);
  const currentMonthStartDateKey = getMonthStartDateKey(year, month);
  const currentMonthEndDateKey = getMonthEndDateKey(year, month);
  const previousMonthDate = new Date(Date.UTC(year, month - 2, 1, 12));
  const previousMonth = previousMonthDate.getUTCMonth() + 1;
  const previousYear = previousMonthDate.getUTCFullYear();
  const comparableDayCount = Math.min(day, getMonthDayCount(previousYear, previousMonth));
  const currentComparableEndDateKey = createDateKey(
    new Date(Date.UTC(year, month - 1, comparableDayCount, 12)),
  );
  const previousMonthStartDateKey = getMonthStartDateKey(previousYear, previousMonth);
  const previousComparableEndDateKey = createDateKey(
    new Date(Date.UTC(previousYear, previousMonth - 1, comparableDayCount, 12)),
  );

  return {
    chartDateKeys: listDateKeys(currentMonthStartDateKey, currentMonthEndDateKey),
    comparisonCurrentDateKeys: listDateKeys(currentMonthStartDateKey, currentComparableEndDateKey),
    elapsedDateKeys: listDateKeys(currentMonthStartDateKey, currentDateKey),
    previousDateKeys: listDateKeys(previousMonthStartDateKey, previousComparableEndDateKey),
  };
}

export function createTrendDateContext(currentDateKey: string): TrendDateContext {
  const week = createWeekContext(currentDateKey);
  const month = createMonthContext(currentDateKey);

  return {
    periods: {
      [TREND_PERIODS.MONTH]: month,
      [TREND_PERIODS.WEEK]: week,
    },
    queryRange: {
      endDateKey: currentDateKey,
      startDateKey:
        month.previousDateKeys[0] < week.previousDateKeys[0]
          ? month.previousDateKeys[0]
          : week.previousDateKeys[0],
    },
  };
}
