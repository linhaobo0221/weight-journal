import { rhythmChart } from '@/features/today/constants/rhythmChart';
import type { RhythmValues } from './todayPresentation';

/** 点坐标使用逻辑像素；line 为 null 表示三条真实记录尚未齐全。 */
export type RhythmGeometry = {
  points: { index: number; x: number; y: number }[];
  line: string | null;
};

/** 共用线性比例保持差值关系；相等读数同高，缺测不插值补点。 */
export function rhythmGeometry(values: RhythmValues, width: number): RhythmGeometry | null {
  const available = values.filter((value): value is number => value !== null);

  if (available.length === 0 || width <= rhythmChart.labelWidth) {
    return null;
  }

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
