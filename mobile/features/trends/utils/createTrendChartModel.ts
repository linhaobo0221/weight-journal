import type {
  TrendChartCoordinate,
  TrendChartModel,
  TrendChartSeriesModel,
  TrendChartTick,
  TrendSeriesDatum,
} from '../types';

const CHART_LEFT = 36;
const CHART_RIGHT = 306;
const CHART_TOP = 30;
const CHART_BOTTOM = 130;
const CHART_ABOVE = 10;
const CHART_BELOW = 150;
const MINIMUM_AXIS_SPAN_KILOGRAMS = 2;
const AXIS_PADDING_KILOGRAMS = 0.2;

type PositionedValue = TrendChartCoordinate & {
  hasValue: boolean;
};

function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatCoordinate(value: number): string {
  return String(roundCoordinate(value));
}

function createTicks(
  values: readonly number[],
  fallbackKilograms: number,
): {
  maximum: number;
  minimum: number;
  ticks: readonly [TrendChartTick, TrendChartTick, TrendChartTick];
} {
  const baseMinimum = values.length > 0 ? Math.min(...values) : fallbackKilograms;
  const baseMaximum = values.length > 0 ? Math.max(...values) : fallbackKilograms;
  const center = (baseMinimum + baseMaximum) / 2;
  const expandedMinimum = Math.min(
    baseMinimum - AXIS_PADDING_KILOGRAMS,
    center - MINIMUM_AXIS_SPAN_KILOGRAMS / 2,
  );
  const expandedMaximum = Math.max(
    baseMaximum + AXIS_PADDING_KILOGRAMS,
    center + MINIMUM_AXIS_SPAN_KILOGRAMS / 2,
  );
  const minimum = Math.floor(expandedMinimum * 2) / 2;
  const maximum = Math.ceil(expandedMaximum * 2) / 2;
  const middle = (minimum + maximum) / 2;

  return {
    maximum,
    minimum,
    ticks: [
      { valueKilograms: maximum, y: CHART_TOP },
      { valueKilograms: middle, y: (CHART_TOP + CHART_BOTTOM) / 2 },
      { valueKilograms: minimum, y: CHART_BOTTOM },
    ],
  };
}

function createSmoothPath(points: readonly TrendChartCoordinate[]): string {
  if (points.length === 0) {
    return '';
  }

  if (points.length === 1) {
    return `M${formatCoordinate(points[0].x)} ${formatCoordinate(points[0].y)}`;
  }

  if (points.length === 2) {
    return `M${formatCoordinate(points[0].x)} ${formatCoordinate(points[0].y)}L${formatCoordinate(
      points[1].x,
    )} ${formatCoordinate(points[1].y)}`;
  }

  const commands = [`M${formatCoordinate(points[0].x)} ${formatCoordinate(points[0].y)}`];

  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[Math.max(0, index - 1)];
    const current = points[index];
    const next = points[index + 1];
    const afterNext = points[Math.min(points.length - 1, index + 2)];
    const minimumY = Math.min(current.y, next.y);
    const maximumY = Math.max(current.y, next.y);
    const controlOne = {
      x: current.x + (next.x - previous.x) / 6,
      y: Math.min(maximumY, Math.max(minimumY, current.y + (next.y - previous.y) / 6)),
    };
    const controlTwo = {
      x: next.x - (afterNext.x - current.x) / 6,
      y: Math.min(maximumY, Math.max(minimumY, next.y - (afterNext.y - current.y) / 6)),
    };

    commands.push(
      `C${formatCoordinate(controlOne.x)} ${formatCoordinate(controlOne.y)} ${formatCoordinate(
        controlTwo.x,
      )} ${formatCoordinate(controlTwo.y)} ${formatCoordinate(next.x)} ${formatCoordinate(next.y)}`,
    );
  }

  return commands.join('');
}

function createSeriesModel(positionedValues: readonly PositionedValue[]): TrendChartSeriesModel {
  const segments: TrendChartCoordinate[][] = [];
  let currentSegment: TrendChartCoordinate[] = [];

  for (const point of positionedValues) {
    if (point.hasValue) {
      currentSegment.push({ x: point.x, y: point.y });
      continue;
    }

    if (currentSegment.length > 0) {
      segments.push(currentSegment);
      currentSegment = [];
    }
  }

  if (currentSegment.length > 0) {
    segments.push(currentSegment);
  }

  return {
    isolatedPoints: segments.filter((segment) => segment.length === 1).flat(),
    paths: segments.filter((segment) => segment.length > 1).map(createSmoothPath),
  };
}

export function createTrendChartModel(
  series: readonly TrendSeriesDatum[],
  targetKilograms: number | null,
): TrendChartModel {
  const recordedValues = series.flatMap((datum) =>
    [datum.morningKilograms, datum.eveningKilograms].filter(
      (value): value is number => value !== null,
    ),
  );
  const axisFallbackKilograms = targetKilograms ?? recordedValues[0] ?? 0;
  const { maximum, minimum, ticks } = createTicks(recordedValues, axisFallbackKilograms);
  const valueRange = maximum - minimum;
  const xStep = series.length <= 1 ? 0 : (CHART_RIGHT - CHART_LEFT) / (series.length - 1);
  const positionY = (value: number) =>
    roundCoordinate(CHART_TOP + ((maximum - value) / valueRange) * (CHART_BOTTOM - CHART_TOP));
  const positionValues = (selector: (datum: TrendSeriesDatum) => number | null) =>
    series.map((datum, index): PositionedValue => {
      const value = selector(datum);
      return {
        hasValue: value !== null,
        x: roundCoordinate(CHART_LEFT + index * xStep),
        y: value === null ? CHART_BOTTOM : positionY(value),
      };
    });

  return {
    evening: createSeriesModel(positionValues((datum) => datum.eveningKilograms)),
    hasRecordedData: recordedValues.length > 0,
    morning: createSeriesModel(positionValues((datum) => datum.morningKilograms)),
    targetY:
      targetKilograms === null
        ? null
        : targetKilograms > maximum
          ? CHART_ABOVE
          : targetKilograms < minimum
            ? CHART_BELOW
            : positionY(targetKilograms),
    ticks,
  };
}
