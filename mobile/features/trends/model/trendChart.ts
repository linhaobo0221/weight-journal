import { gramsPerWeightUnit, type WeightUnit } from '@/shared/utils/weight';
import type { TrendPeriod } from './trendRange';
import type { TrendData } from './trendSnapshot';

const minimumAxisSpanGrams = 1000;
const axisTickCount = 4;

export const chartFrame = {
  width: 305,
  height: 198,
  top: 12,
  bottom: 156,
  gridLeft: 36,
  right: 2,
} as const;

export function chartGeometry(period: TrendPeriod, width: number, axisWidth = 30) {
  const extra = Math.max(0, axisWidth - 30);
  return period === 'week'
    ? {
        left: 45 + extra,
        right: width - 14,
        bandWidth: 22,
        bandHeight: 162,
        bandRadius: 11,
        pointRadius: 3.5,
        selectedRadius: 5,
        lineWidth: 2.5,
        pointStroke: 1.5,
      }
    : {
        left: 40 + extra,
        right: width - 7,
        bandWidth: 15,
        bandHeight: 172,
        bandRadius: 7,
        pointRadius: 1.8,
        selectedRadius: 4,
        lineWidth: 1.8,
        pointStroke: 0,
      };
}

/** One date lattice for both series; never bridge a missing day or invent a control point. */
export function buildTrendChart(data: TrendData, unit: WeightUnit, width: number, axisWidth = 30) {
  const geometry = chartGeometry(data.period, width, axisWidth);
  const xAt = (index: number) =>
    geometry.left + (index * (geometry.right - geometry.left)) / (data.days.length - 1);
  const span =
    data.maximum === null || data.minimum === null
      ? 0
      : Math.max(minimumAxisSpanGrams, data.maximum - data.minimum);
  const axisMaximum =
    data.maximum === null || data.minimum === null
      ? null
      : (data.maximum + data.minimum + span) / 2;
  const yAt = (grams: number) =>
    axisMaximum === null
      ? (chartFrame.top + chartFrame.bottom) / 2
      : chartFrame.top + ((axisMaximum - grams) / span) * (chartFrame.bottom - chartFrame.top);
  const series = (period: 'morning' | 'evening') => {
    let path = '';
    let connected = false;
    const points: { date: string; index: number; x: number; y: number }[] = [];
    for (const [index, day] of data.days.entries()) {
      const value = day[period];
      if (value === null) {
        connected = false;
        continue;
      }
      const x = xAt(index);
      const y = yAt(value);
      path += `${connected ? 'L' : 'M'} ${x} ${y} `;
      points.push({ date: day.date, index, x, y });
      connected = true;
    }
    return { period, path, points };
  };
  const tickIntervals = axisTickCount - 1;
  const stepInUnit = span / tickIntervals / gramsPerWeightUnit[unit];
  const precision = stepInUnit < 1 ? 2 : 1;
  const ticks = Array.from({ length: axisTickCount }, (_, index) => {
    const fraction = index / tickIntervals;
    const y = chartFrame.top + fraction * (chartFrame.bottom - chartFrame.top);
    const value = axisMaximum === null ? null : axisMaximum - span * fraction;
    return {
      index,
      y,
      label:
        value === null
          ? index === 2
            ? '—'
            : ''
          : (value / gramsPerWeightUnit[unit]).toFixed(precision).replace(/(\.\d)0$/, '$1'),
    };
  });
  const indices =
    data.period === 'week'
      ? data.days.map((_, index) => index)
      : [0, 1, 2, 3].map((index) => Math.round((index * (data.days.length - 1)) / 3));
  return {
    geometry,
    gridLeft: chartFrame.gridLeft + Math.max(0, axisWidth - 30),
    series: [series('morning'), series('evening')],
    ticks,
    dates: indices.map((index) => ({ index, x: xAt(index), date: data.days[index].date })),
  };
}
