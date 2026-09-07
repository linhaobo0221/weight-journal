import type { WeightRecord } from '@/features/records';
import { listDates, trendRanges } from '../model/trendRange';

// Temporary device preview, independent of __DEV__ and the reset command.
// Set to false to restore the existing SQLite query in useTrendsController.
export const trendsMockEnabled = true;

// Morning / evening grams for calendar days 1–31; shorter months use their actual days.
const dailyWeightsGrams = [
  [62400, 62800],
  [62300, 62700],
  [62500, 62900],
  [62400, 62800],
  [62200, 62700],
  [62300, 62600],
  [62200, 62600],
  [62100, 62500],
  [62300, 62700],
  [62200, 62600],
  [62000, 62400],
  [62100, 62500],
  [62000, 62300],
  [61900, 62300],
  [62100, 62500],
  [62000, 62400],
  [61800, 62200],
  [61900, 62300],
  [61800, 62200],
  [61700, 62100],
  [61900, 62300],
  [61800, 62200],
  [61600, 62000],
  [61700, 62100],
  [61600, 62000],
  [61500, 61900],
  [61700, 62100],
  [61600, 62000],
  [61400, 61800],
  [61500, 61900],
  [61400, 61800],
] as const;

// Fixed daily differences make selecting a date visible in both comparison readouts.
const previousMonthOffsetsGrams = [
  [700, 1000],
  [900, 800],
  [600, 1100],
  [1000, 700],
  [800, 1200],
  [1100, 900],
  [500, 600],
] as const;

/** One in-memory series covers both views and their comparison periods, without database writes. */
export function createMockTrendRecords(today: string): WeightRecord[] {
  const { query, month } = trendRanges(today);
  return listDates(query).flatMap((date) => {
    const dayIndex = Number(date.slice(8)) - 1;
    const weights = dailyWeightsGrams[dayIndex];
    const previousOffsets = previousMonthOffsetsGrams[dayIndex % previousMonthOffsetsGrams.length];
    return (['morning', 'evening'] as const).map((period, index) => {
      const recordedAt = Date.parse(`${date}T${period === 'morning' ? '07' : '21'}:00:00Z`);
      const monthOffset =
        date < month.start ? previousOffsets[index] : date > month.end ? -1000 : 0;
      return {
        date,
        period,
        grams: weights[index] + monthOffset,
        recordedAt,
        utcOffsetMinutes: 0,
        updatedAt: recordedAt,
        revision: 1,
        mutationId: `00000000-0000-4000-8000-${date.replaceAll('-', '')}000${index + 1}`,
      };
    });
  });
}
