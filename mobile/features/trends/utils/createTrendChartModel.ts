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
const MINIMUM_AXIS_SPAN_KILOGRAMS = 2;
const AXIS_PADDING_KILOGRAMS = 0.2;
const MINIMUM_DYNAMIC_RANGE_KILOGRAMS = 0.2;
const FULL_DYNAMIC_RANGE_KILOGRAMS = 1.5;
const MINIMUM_DATA_HEIGHT_RATIO = 0.12;
const MAXIMUM_DATA_HEIGHT_RATIO = 0.4;
const AXIS_MIDDLE_STEP_KILOGRAMS = 0.5;
const NICE_AXIS_SPAN_FACTORS = [1, 1.2, 1.5, 2, 3, 4, 5, 6, 8, 10] as const;
const WEEK_DAY_COUNT = 7;
const WEEK_POINT_METRICS = {
  eveningRadius: 4,
  morningRadius: 4.5,
  strokeWidth: 1.5,
} as const;
const MONTH_POINT_METRICS = {
  eveningRadius: 2.25,
  morningRadius: 2.5,
  strokeWidth: 0.75,
} as const;

type PositionedValue = TrendChartCoordinate & {
  hasValue: boolean;
};

function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatCoordinate(value: number): string {
  return String(roundCoordinate(value));
}

function chooseNiceAxisSpan(idealSpan: number, hardMinimumSpan: number): number {
  const exponent = Math.floor(Math.log10(idealSpan));
  const candidates = [-1, 0, 1]
    .flatMap((offset) => NICE_AXIS_SPAN_FACTORS.map((factor) => factor * 10 ** (exponent + offset)))
    .filter((candidate) => candidate >= hardMinimumSpan);

  return candidates.reduce((closest, candidate) =>
    Math.abs(candidate - idealSpan) < Math.abs(closest - idealSpan) ? candidate : closest,
  );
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
  const dataSpan = baseMaximum - baseMinimum;
  const dynamicRangeProgress = Math.min(
    1,
    Math.max(
      0,
      (dataSpan - MINIMUM_DYNAMIC_RANGE_KILOGRAMS) /
        (FULL_DYNAMIC_RANGE_KILOGRAMS - MINIMUM_DYNAMIC_RANGE_KILOGRAMS),
    ),
  );
  const targetDataHeightRatio =
    MINIMUM_DATA_HEIGHT_RATIO +
    dynamicRangeProgress * (MAXIMUM_DATA_HEIGHT_RATIO - MINIMUM_DATA_HEIGHT_RATIO);
  const idealAxisSpan =
    dataSpan === 0 ? MINIMUM_AXIS_SPAN_KILOGRAMS : dataSpan / targetDataHeightRatio;
  const hardMinimumAxisSpan = Math.max(
    MINIMUM_AXIS_SPAN_KILOGRAMS,
    dataSpan + AXIS_PADDING_KILOGRAMS * 2,
    dataSpan / MAXIMUM_DATA_HEIGHT_RATIO,
  );
  const axisSpan = chooseNiceAxisSpan(
    Math.max(idealAxisSpan, hardMinimumAxisSpan),
    hardMinimumAxisSpan,
  );
  const middle = Math.round(center / AXIS_MIDDLE_STEP_KILOGRAMS) * AXIS_MIDDLE_STEP_KILOGRAMS;
  const minimum = middle - axisSpan / 2;
  const maximum = middle + axisSpan / 2;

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
    paths: segments.filter((segment) => segment.length > 1).map(createSmoothPath),
    points: segments.flat(),
  };
}

export function createTrendChartModel(series: readonly TrendSeriesDatum[]): TrendChartModel {
  const recordedValues = series.flatMap((datum) =>
    [datum.morningKilograms, datum.eveningKilograms].filter(
      (value): value is number => value !== null,
    ),
  );
  const axisFallbackKilograms = recordedValues[0] ?? 0;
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
    pointMetrics: series.length <= WEEK_DAY_COUNT ? WEEK_POINT_METRICS : MONTH_POINT_METRICS,
    ticks,
  };
}
