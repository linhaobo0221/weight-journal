import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { formatWeightValue, formatWeightWithUnit } from '@/shared/utils/weightUnits';

const CHART_LEFT = 50;
const CHART_MIDDLE = 150;
const CHART_RIGHT = 250;
const CHART_TOP = 5;
const CHART_BOTTOM = 39;
const MINIMUM_AXIS_SPAN_KILOGRAMS = 0.6;
const AXIS_PADDING_KILOGRAMS = 0.1;
const AXIS_PADDING_RATIO = 0.2;

export type DailyRhythmChartPoint = {
  displayValue: string | null;
  hasValue: boolean;
  x: number;
  y: number;
};

export type DailyRhythmChartModel = {
  paths: readonly string[];
  points: readonly [DailyRhythmChartPoint, DailyRhythmChartPoint, DailyRhythmChartPoint];
};

type PositionedValue = DailyRhythmChartPoint & {
  numericValue: number | null;
};

function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

function createPath(points: readonly DailyRhythmChartPoint[]): string {
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`).join('');
}

function createPaths(points: readonly PositionedValue[]): readonly string[] {
  const paths: string[] = [];
  let currentSegment: DailyRhythmChartPoint[] = [];

  for (const point of points) {
    if (point.hasValue) {
      currentSegment.push(point);
      continue;
    }

    if (currentSegment.length >= 2) {
      paths.push(createPath(currentSegment));
    }
    currentSegment = [];
  }

  if (currentSegment.length >= 2) {
    paths.push(createPath(currentSegment));
  }

  return paths;
}

function toDisplayValue(kilograms: string | null, weightUnit: AppWeightUnit): number | null {
  return kilograms === null ? null : Number(formatWeightValue(kilograms, weightUnit));
}

/**
 * Builds the fixed three-stage A06 rhythm chart from display-rounded values.
 * Missing stages remain empty and split the line instead of being bridged.
 */
export function createDailyRhythmChartModel(
  weightsKilograms: readonly [string | null, string | null, string | null],
  weightUnit: AppWeightUnit,
): DailyRhythmChartModel {
  const xCoordinates = [CHART_LEFT, CHART_MIDDLE, CHART_RIGHT] as const;
  const displayValues = weightsKilograms.map((weight) => toDisplayValue(weight, weightUnit));
  const recordedValues = displayValues.filter((value): value is number => value !== null);
  const recordedMinimum = Math.min(...recordedValues);
  const recordedMaximum = Math.max(...recordedValues);
  const center = recordedValues.length === 0 ? 0 : (recordedMinimum + recordedMaximum) / 2;
  const minimumSpan = Number(formatWeightValue(MINIMUM_AXIS_SPAN_KILOGRAMS, weightUnit));
  const recordedSpan = recordedValues.length === 0 ? 0 : recordedMaximum - recordedMinimum;
  const minimumAxisPadding = Number(formatWeightValue(AXIS_PADDING_KILOGRAMS, weightUnit));
  const axisPadding = Math.max(minimumAxisPadding, recordedSpan * AXIS_PADDING_RATIO);
  const axisSpan = Math.max(minimumSpan, recordedSpan + axisPadding * 2);
  const axisMaximum = center + axisSpan / 2;
  const positionY = (value: number) =>
    roundCoordinate(CHART_TOP + ((axisMaximum - value) / axisSpan) * (CHART_BOTTOM - CHART_TOP));
  const positionedValues = displayValues.map(
    (numericValue, index): PositionedValue => ({
      displayValue:
        weightsKilograms[index] === null
          ? null
          : formatWeightWithUnit(weightsKilograms[index], weightUnit),
      hasValue: numericValue !== null,
      numericValue,
      x: xCoordinates[index],
      y: numericValue === null ? (CHART_TOP + CHART_BOTTOM) / 2 : positionY(numericValue),
    }),
  ) as [PositionedValue, PositionedValue, PositionedValue];

  return {
    paths: createPaths(positionedValues),
    points: positionedValues.map(({ numericValue: _numericValue, ...point }) => point) as [
      DailyRhythmChartPoint,
      DailyRhythmChartPoint,
      DailyRhythmChartPoint,
    ],
  };
}
