import { gramsPerWeightUnit, type WeightUnit } from '@/shared/utils/weight';
import { buildTrendAxis } from './trendAxis';
import type { TrendPeriod } from './trendRange';
import type { TrendData } from './trendSnapshot';

/** 几何数值均为逻辑像素，与记录中的克值分开。 */
export type TrendChartGeometry = {
  left: number;
  right: number;
  bandWidth: number;
  bandHeight: number;
  bandRadius: number;
  pointRadius: number;
  selectedRadius: number;
  lineWidth: number;
  pointStroke: number;
};

type TrendPointGeometry = { date: string; index: number; x: number; y: number };

type TrendSeries = { period: 'morning' | 'evening'; path: string; points: TrendPointGeometry[] };

export type TrendChartModel = {
  geometry: TrendChartGeometry;
  gridLeft: number;
  series: TrendSeries[];
  ticks: { index: number; y: number; label: string }[];
  dates: { index: number; x: number; date: string }[];
};

type BuildTrendChartInput = {
  data: TrendData;
  unit: WeightUnit;
  width: number;
  axisWidth?: number;
};

type BuildTrendSeriesInput = {
  data: TrendData;
  geometry: TrendChartGeometry;
  axisMaximumGrams: number | null;
  spanGrams: number;
  period: 'morning' | 'evening';
};

type TrendYAtInput = {
  axisMaximumGrams: number | null;
  spanGrams: number;
  weightGrams: number;
};

type ChartGeometryInput = {
  period: TrendPeriod;
  width: number;
  axisWidth?: number;
};

// 包含顶部和底部：四条网格线形成三个等距间隔。
const axisTickCount = 4;

/**
 * 图表的逻辑像素坐标基准。width 是首次布局前的宽度，之后使用容器实测宽度。
 * top / bottom 限定折线的纵向绘图区，其余高度用于选中带和下方日期文字。
 */
export const chartFrame = {
  width: 305,
  height: 198,
  top: 12,
  bottom: 156,
  gridLeft: 36,
  right: 2,
} as const;

// 按日历索引等距分配横坐标，首日和末日分别对应左右端点。
// 分母是完整日期数减一，而非有记录的天数；稀疏数据也保持整周 / 整月跨度。
function trendXAt(geometry: TrendChartGeometry, dayCount: number, index: number): number {
  return geometry.left + (index * (geometry.right - geometry.left)) / (dayCount - 1);
}

// SVG 的 y 向下增大，所以用“轴最大值 - 体重”：体重越大，点越靠上。
// 坐标始终用克计算；显示单位只影响后面的标签。空轴的中线值仅是兜底坐标，
// 正常空数据没有记录点，不会因此绘制一条虚构的水平线。
function trendYAt({ axisMaximumGrams, spanGrams, weightGrams }: TrendYAtInput): number {
  return axisMaximumGrams === null
    ? (chartFrame.top + chartFrame.bottom) / 2
    : chartFrame.top +
        ((axisMaximumGrams - weightGrams) / spanGrams) * (chartFrame.bottom - chartFrame.top);
}

// 每个时段独立生成路径，但使用同一 trendXAt / trendYAt。晨重高于晚重时自然位于其上方，
// 高低关系反转时自然交叉；不按大小交换时段，相等的读数保留重合坐标。
function buildTrendSeries({
  data: trendData,
  geometry,
  axisMaximumGrams,
  spanGrams,
  period,
}: BuildTrendSeriesInput): TrendSeries {
  let path = '';
  let connected = false;
  const points: TrendPointGeometry[] = [];

  for (const [index, day] of trendData.days.entries()) {
    const weightGrams = day[period];

    if (weightGrams === null) {
      // 当前时段缺测就断开连接；另一时段是否有值不影响这条线。
      connected = false;

      continue;
    }

    const x = trendXAt(geometry, trendData.days.length, index);

    const y = trendYAt({
      axisMaximumGrams,
      spanGrams,
      weightGrams,
    });

    // M 移动到新片段起点，L 连接前一天的实际记录；缺测后的首点重新用 M。
    // 单独保存 points，使孤立点即使没有可见线段也能显示和被选中。
    path += `${connected ? 'L' : 'M'} ${x} ${y} `;
    points.push({ date: day.date, index, x, y });
    connected = true;
  }

  return { period, path, points };
}

/**
 * 周图与月图沿用各自的点径、线宽和选中带尺寸；数值缩放仍共用同一纵轴算法。
 * axisWidth 是原生文字实测的刻度宽度，超过默认 30 时增加左侧留白，避免压住图线。
 * 返回的 left / right 同时供绘图与手势命中计算使用，保证触摸日期与点的位置一致。
 */
export function chartGeometry({
  period,
  width,
  axisWidth = 30,
}: ChartGeometryInput): TrendChartGeometry {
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

/**
 * 将已计算的趋势数据转换为 SVG 路径、记录点、纵轴刻度和横轴标签。
 * 此层只负责坐标与呈现，不读取数据库，也不重新计算均值或同期差额。
 * data.days 必须是完整日历范围：周为 7 天，月为实际 28–31 天，缺测仍占据日期位置。
 */
export function buildTrendChart({
  data: trendData,
  unit,
  width,
  axisWidth = 30,
}: BuildTrendChartInput): TrendChartModel {
  const geometry = chartGeometry({ period: trendData.period, width, axisWidth });

  const axis = buildTrendAxis(trendData.minimum, trendData.maximum);
  const spanGrams = axis?.span ?? 0;
  const axisMaximumGrams = axis?.maximum ?? null;

  // 刻度在显示跨度上等分。间隔小于 1 个显示单位时保留两位小数，
  // 否则保留一位；只精简多余的末尾 0，显示舍入不反向修改点坐标。
  const tickIntervals = axisTickCount - 1;
  const stepInUnit = spanGrams / tickIntervals / gramsPerWeightUnit[unit];
  const precision = stepInUnit < 1 ? 2 : 1;

  const ticks = Array.from({ length: axisTickCount }, (_, index) => {
    const fraction = index / tickIntervals;
    const y = chartFrame.top + fraction * (chartFrame.bottom - chartFrame.top);
    const tickGrams = axisMaximumGrams === null ? null : axisMaximumGrams - spanGrams * fraction;

    let label: string;

    if (tickGrams === null) {
      label = index === 2 ? '—' : '';
    } else {
      label = (tickGrams / gramsPerWeightUnit[unit]).toFixed(precision).replace(/(\.\d)0$/, '$1');
    }

    return { index, y, label };
  });

  // 周图标注每天；月图只选四个接近等分位置的日期标签，包含月初和月末。
  // 减少的是文字标签数量，不是记录点数量，也不会把日期聚合成四个数据点。
  const indices =
    trendData.period === 'week'
      ? trendData.days.map((_, index) => index)
      : [0, 1, 2, 3].map((index) => Math.round((index * (trendData.days.length - 1)) / 3));

  return {
    geometry,
    gridLeft: chartFrame.gridLeft + Math.max(0, axisWidth - 30),

    series: [
      buildTrendSeries({
        data: trendData,
        geometry,
        axisMaximumGrams,
        spanGrams,
        period: 'morning',
      }),

      buildTrendSeries({
        data: trendData,
        geometry,
        axisMaximumGrams,
        spanGrams,
        period: 'evening',
      }),
    ],

    ticks,

    dates: indices.map((index) => ({
      index,
      x: trendXAt(geometry, trendData.days.length, index),
      date: trendData.days[index].date,
    })),
  };
}
