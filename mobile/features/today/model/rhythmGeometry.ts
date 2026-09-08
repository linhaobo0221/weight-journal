import { rhythmChart } from '@/features/today/constants/rhythmChart';
import type { RhythmValues } from './todayPresentation';

/** One linear scale preserves ratios. Equal readings stay level; no missing values are interpolated. */
export function rhythmGeometry(values: RhythmValues, width: number) {
  const available = values.filter((value): value is number => value !== null);

  if (available.length === 0 || width <= rhythmChart.labelWidth) return null;

  const complete = available.length === values.length;
  const inset = rhythmChart.labelWidth / 2;
  const x = [inset, width / 2, width - inset];
  const highest = Math.max(...available);

  const range = highest - Math.min(...available);
  const scaleRange = complete ? range : Math.max(range, rhythmChart.partialReferenceRangeGrams);
  const span = Math.min(rhythmChart.verticalSpan, (width / 2 - inset) * rhythmChart.maxSlope);

  const points = values.flatMap((value, index) =>
    value === null
      ? []
      : [
          {
            index,
            x: x[index],

            y:
              complete && range === 0
                ? rhythmChart.centerY
                : rhythmChart.centerY - span / 2 + ((highest - value) / scaleRange) * span,
          },
        ],
  );

  return {
    points,
    line: complete ? points.map((point) => `${point.x},${point.y}`).join(' ') : null,
  };
}
