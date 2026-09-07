import { rhythmChart } from '@/features/today/constants/rhythmChart';
import type { RhythmValues } from './todayPresentation';

/** One linear scale preserves ratios. Equal readings stay level; no missing values are interpolated. */
export function rhythmGeometry(values: RhythmValues, width: number) {
  const [last, morning, evening] = values;
  if (last === null || morning === null || evening === null || width <= rhythmChart.labelWidth)
    return null;
  const inset = rhythmChart.labelWidth / 2;
  const x = [inset, width / 2, width - inset];
  const range = Math.max(last, morning, evening) - Math.min(last, morning, evening);
  const midpoint = (Math.max(last, morning, evening) + Math.min(last, morning, evening)) / 2;
  const span = Math.min(rhythmChart.verticalSpan, (width / 2 - inset) * rhythmChart.maxSlope);
  const points = [last, morning, evening].map((value, index) => ({
    x: x[index],
    y:
      range === 0 ? rhythmChart.centerY : rhythmChart.centerY - ((value - midpoint) / range) * span,
  }));
  return { points, line: points.map((point) => `${point.x},${point.y}`).join(' ') };
}
