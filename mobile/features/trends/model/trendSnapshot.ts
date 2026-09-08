import type { RecordPeriod, WeightRecord } from '@/features/records';
import {
  type DateRange,
  listDates,
  type TrendPeriod,
  trendComparisonDate,
  trendRanges,
} from './trendRange';

/** 一天的晨晚原值与各自同期差额，均以克表示；null 表示缺测或无法比较。 */
export type TrendDay = {
  date: string;
  morning: number | null;
  evening: number | null;
  morningChange: number | null;
  eveningChange: number | null;
};

/**
 * 单个周期的完整计算结果。days 保留每个日历日；极值覆盖晨晚两组记录，
 * morningAverage 仅统计晨重。它们均为原始数据统计，不包含纵轴额外留白。
 */
export type TrendData = {
  period: TrendPeriod;
  range: DateRange;
  days: TrendDay[];
  minimum: number | null;
  maximum: number | null;
  morningAverage: number | null;
};

// 均值的分母是该时段实际记录条数，不是整周 / 整月天数；不把缺测当成零。
// 平均后允许出现小数克，保留精度，直到呈现层才按用户单位格式化。
function mean(records: WeightRecord[], period: RecordPeriod): number | null {
  const values = records.filter((record) => record.period === period);

  return values.length
    ? values.reduce((sum, record) => sum + record.grams, 0) / values.length
    : null;
}

/** 按日期与时段查询；显式接收索引，不捕获某次快照的局部变量。 */
function weightAt(
  weights: ReadonlyMap<string, number>,
  date: string | null,
  period: RecordPeriod,
): number | null {
  return date === null ? null : (weights.get(`${date}:${period}`) ?? null);
}

function weightChange(value: number | null, baseline: number | null): number | null {
  // 比较必须是“当前值 - 同期同一时段值”。任一侧缺失即无法比较，
  // 不取邻近日期、周期均值，也不是用当天晚重减晨重。
  return value === null || baseline === null ? null : value - baseline;
}

function buildTrendDay(
  date: string,
  period: TrendPeriod,
  weights: ReadonlyMap<string, number>,
): TrendDay {
  const previousDate = trendComparisonDate(date, period);
  const morning = weightAt(weights, date, 'morning');
  const evening = weightAt(weights, date, 'evening');

  return {
    date,
    morning,
    evening,
    morningChange: weightChange(morning, weightAt(weights, previousDate, 'morning')),
    eveningChange: weightChange(evening, weightAt(weights, previousDate, 'evening')),
  };
}

function buildTrendPeriod(
  period: TrendPeriod,
  range: DateRange,
  records: WeightRecord[],
  weights: ReadonlyMap<string, number>,
): TrendData {
  // 旧周期只用于差额比较，不能混入当前周期的最高、最低或平均值。
  const current = records.filter(
    (record) => record.date >= range.start && record.date <= range.end,
  );

  // 先铺完整日历再填记录，保证稀疏月份的点仍落在真实日号上。
  const days = listDates(range).map((date) => buildTrendDay(date, period, weights));

  // 共用纵轴必须同时容纳晨晚极值；单时段缺测不妨碍另一时段参与统计。
  const values = current.map((record) => record.grams);

  return {
    period,
    range,
    days,
    minimum: values.length ? Math.min(...values) : null,
    maximum: values.length ? Math.max(...values) : null,
    morningAverage: mean(current, 'morning'),
  };
}

/**
 * 将一次读取的 WeightRecord[] 派生为周、月两份视图，供 Controller 一起发布。
 * records 来自 SQLite 或 mock 的同一公开记录合同，包含当前周期和比较周期。
 * 纯函数不关心数据来源、不写库；同一批数据的曲线、极值、均值与差额保持一致。
 */
export function buildTrendSnapshot(records: WeightRecord[], today: string) {
  const ranges = trendRanges(today);

  // 记录主键是“日期 + 时段”，使用相同键建立查询表，避免逐日重复扫描记录数组。
  // 两个时段保持独立，不假定晚重更大，也不将某个时段的值补给另一个时段。
  const weights = new Map(
    records.map((record) => [`${record.date}:${record.period}`, record.grams]),
  );

  // 将计算时的 today 一起保存；刷新失败时，旧数据仍配套旧日期显示。
  return {
    today,
    week: buildTrendPeriod('week', ranges.week, records, weights),
    month: buildTrendPeriod('month', ranges.month, records, weights),
  };
}

export type TrendSnapshot = ReturnType<typeof buildTrendSnapshot>;
