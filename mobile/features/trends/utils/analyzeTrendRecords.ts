import type { AppDayRecords } from '@/infra/app-data/appDataTypes';

import type {
  TrendAnalysis,
  TrendInsightKind,
  TrendPeriodDateContext,
  TrendSeriesDatum,
} from '../types';

const MINIMUM_COMPARISON_WEIGHT_COUNT = 3;
const MINIMUM_COMPARISON_COVERAGE = 0.5;
const STABLE_DELTA_KILOGRAMS = 0.2;
const NOTABLE_DELTA_KILOGRAMS = 1;
const SLOPE_CHANGE_TOLERANCE_KILOGRAMS = 0.2;

function toKilograms(weight: string): number | null {
  const value = Number(weight);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function average(values: readonly number[]): number | null {
  if (values.length === 0) {
    return null;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function getMorningValues(
  dateKeys: readonly string[],
  recordsByDate: ReadonlyMap<string, AppDayRecords>,
): readonly number[] {
  return dateKeys.flatMap((dateKey) => {
    const weight = recordsByDate.get(dateKey)?.morningRecord?.weight;
    const kilograms = weight ? toKilograms(weight) : null;
    return kilograms === null ? [] : [kilograms];
  });
}

function calculateMorningSlopeChange(
  dateKeys: readonly string[],
  recordsByDate: ReadonlyMap<string, AppDayRecords>,
): number | null {
  const observations = dateKeys.flatMap((dateKey, index) => {
    const weight = recordsByDate.get(dateKey)?.morningRecord?.weight;
    const kilograms = weight ? toKilograms(weight) : null;
    return kilograms === null ? [] : [{ kilograms, x: index }];
  });

  if (observations.length < 2) {
    return null;
  }

  const meanX =
    observations.reduce((sum, observation) => sum + observation.x, 0) / observations.length;
  const meanY =
    observations.reduce((sum, observation) => sum + observation.kilograms, 0) / observations.length;
  const denominator = observations.reduce(
    (sum, observation) => sum + (observation.x - meanX) ** 2,
    0,
  );

  if (denominator === 0) {
    return 0;
  }

  const slope =
    observations.reduce(
      (sum, observation) => sum + (observation.x - meanX) * (observation.kilograms - meanY),
      0,
    ) / denominator;
  return slope * (observations[observations.length - 1].x - observations[0].x);
}

function hasEnoughComparisonData(valueCount: number, expectedDateCount: number): boolean {
  const requiredCount = Math.max(
    MINIMUM_COMPARISON_WEIGHT_COUNT,
    Math.ceil(expectedDateCount * MINIMUM_COMPARISON_COVERAGE),
  );
  return valueCount >= requiredCount;
}

function classifyInsight(input: {
  comparisonDeltaKilograms: number | null;
  currentComparisonCount: number;
  currentComparisonDateCount: number;
  morningSlopeChangeKilograms: number | null;
  previousCount: number;
  previousDateCount: number;
}): TrendInsightKind {
  if (
    input.comparisonDeltaKilograms === null ||
    !hasEnoughComparisonData(input.currentComparisonCount, input.currentComparisonDateCount) ||
    !hasEnoughComparisonData(input.previousCount, input.previousDateCount)
  ) {
    return 'insufficient';
  }

  const delta = input.comparisonDeltaKilograms;
  const slopeChange = input.morningSlopeChangeKilograms ?? 0;

  if (Math.abs(delta) < STABLE_DELTA_KILOGRAMS) {
    return Math.abs(slopeChange) <= SLOPE_CHANGE_TOLERANCE_KILOGRAMS ? 'stable' : 'fluctuating';
  }

  if (delta < 0) {
    if (slopeChange > SLOPE_CHANGE_TOLERANCE_KILOGRAMS) {
      return 'fluctuating';
    }

    return Math.abs(delta) >= NOTABLE_DELTA_KILOGRAMS ? 'notable-decrease' : 'gradual-decrease';
  }

  if (slopeChange < -SLOPE_CHANGE_TOLERANCE_KILOGRAMS) {
    return 'fluctuating';
  }

  return delta >= NOTABLE_DELTA_KILOGRAMS ? 'notable-increase' : 'gradual-increase';
}

function createSeries(
  dateKeys: readonly string[],
  recordsByDate: ReadonlyMap<string, AppDayRecords>,
): readonly TrendSeriesDatum[] {
  return dateKeys.map((dateKey) => {
    const dayRecords = recordsByDate.get(dateKey);
    return {
      dateKey,
      eveningKilograms: dayRecords?.eveningRecord
        ? toKilograms(dayRecords.eveningRecord.weight)
        : null,
      morningKilograms: dayRecords?.morningRecord
        ? toKilograms(dayRecords.morningRecord.weight)
        : null,
    };
  });
}

export function analyzeTrendRecords(
  records: readonly AppDayRecords[],
  dateContext: TrendPeriodDateContext,
): TrendAnalysis {
  const recordsByDate = new Map(records.map((record) => [record.dateKey, record]));
  const morningValues = getMorningValues(dateContext.elapsedDateKeys, recordsByDate);
  const currentComparisonValues = getMorningValues(
    dateContext.comparisonCurrentDateKeys,
    recordsByDate,
  );
  const previousValues = getMorningValues(dateContext.previousDateKeys, recordsByDate);
  const currentComparisonAverage = average(currentComparisonValues);
  const previousAverage = average(previousValues);
  const comparisonDeltaKilograms =
    currentComparisonAverage === null || previousAverage === null
      ? null
      : currentComparisonAverage - previousAverage;
  const recordCount = dateContext.elapsedDateKeys.reduce((count, dateKey) => {
    const dayRecords = recordsByDate.get(dateKey);
    return (
      count +
      Number(Boolean(dayRecords?.morningRecord)) +
      Number(Boolean(dayRecords?.eveningRecord))
    );
  }, 0);
  const expectedRecordCount = dateContext.elapsedDateKeys.length * 2;
  const morningSlopeChangeKilograms = calculateMorningSlopeChange(
    dateContext.elapsedDateKeys,
    recordsByDate,
  );

  return {
    averageMorningKilograms: average(morningValues),
    comparisonDeltaKilograms,
    completionRate:
      expectedRecordCount === 0 ? 0 : Math.round((recordCount / expectedRecordCount) * 100),
    expectedRecordCount,
    fluctuationKilograms:
      morningValues.length < 2 ? null : Math.max(...morningValues) - Math.min(...morningValues),
    insightKind: classifyInsight({
      comparisonDeltaKilograms,
      currentComparisonCount: currentComparisonValues.length,
      currentComparisonDateCount: dateContext.comparisonCurrentDateKeys.length,
      morningSlopeChangeKilograms,
      previousCount: previousValues.length,
      previousDateCount: dateContext.previousDateKeys.length,
    }),
    recordCount,
    series: createSeries(dateContext.chartDateKeys, recordsByDate),
  };
}
