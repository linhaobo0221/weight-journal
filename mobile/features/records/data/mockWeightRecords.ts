import { isLocalDateKey, localMonthRange, offsetDate } from '@/shared/utils/localDate';
import { recordPeriods, type WeightRecord } from '../model/weightRecord';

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

/** Shared preview values depend on the date and reference month, never on the requesting page. */
export function createMockWeightRecords(
  range: { start: string; end: string },
  referenceDate: string,
): WeightRecord[] {
  const dayCount =
    (Date.parse(`${range.end}T12:00:00Z`) - Date.parse(`${range.start}T12:00:00Z`)) / 86_400_000 +
    1;
  if (
    !isLocalDateKey(range.start) ||
    !isLocalDateKey(range.end) ||
    !isLocalDateKey(referenceDate) ||
    dayCount < 1 ||
    dayCount > 70
  ) {
    throw new Error('INVALID_MOCK_WEIGHT_RANGE');
  }
  const month = localMonthRange(referenceDate);
  return Array.from({ length: dayCount }, (_, index) => offsetDate(range.start, index)).flatMap(
    (date) => {
      // The record contract requires positive Unix timestamps, including in preview fixtures.
      if (date < '1970-01-01') return [];
      const dayIndex = Number(date.slice(8)) - 1;
      const weights = dailyWeightsGrams[dayIndex];
      const previousOffsets =
        previousMonthOffsetsGrams[dayIndex % previousMonthOffsetsGrams.length];
      return recordPeriods.map((period, index) => {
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
    },
  );
}
