import type { UserSettings } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatLocalDate } from '@/shared/utils/localDate';
import { formatWeight } from '@/shared/utils/weight';
import { trendComparisonDate } from './trendRange';
import type { TrendData } from './trendSnapshot';

function formatTrendWeight(settings: UserSettings, grams: number | null) {
  return grams === null ? '—' : formatWeight(grams, settings.weightUnit);
}

function formatTrendMeasurement(settings: UserSettings, unit: string, grams: number | null) {
  return grams === null ? '—' : `${formatTrendWeight(settings, grams)} ${unit}`;
}

// 先将绝对值按显示单位舍入，再决定是否带符号，避免很小的差值显示为“−0.0”。
// 真正的零保留“0.0 + 单位”，只有无法比较的 null 才显示“—”。
function formatTrendDifference(settings: UserSettings, unit: string, grams: number | null) {
  if (grams === null) return '—';

  const value = formatTrendWeight(settings, Math.abs(grams));

  return `${Number(value) === 0 ? '' : grams < 0 ? '−' : '+'}${value} ${unit}`;
}

// 复用共通日期格式及各语言星期，只去掉固定的 YYYY/ 前缀。
function formatTrendDate(language: AppLanguage, date: string | null) {
  return date === null ? '—' : formatLocalDate(date, language).slice(5);
}

/**
 * 把纯数据模型转换为三语 UI 所需的文字和选中态。
 * 单位换算、舍入、符号和缺省文字集中在这里；原始 data 原样保留供图表计算坐标。
 * 选日只改变选中读数和比较值，整周 / 整月的均值、极值和纵轴依据保持不变。
 */
export function presentTrend(
  data: TrendData,
  selectedDate: string,
  settings: UserSettings,
  language: AppLanguage,
  copy: Translations,
) {
  const text = copy.trends;
  const labels = text[data.period];
  const unit = copy.unit.symbols[settings.weightUnit];

  // 正常选中日期由 Controller 保证在范围内；若未找到则回到完整日期数组的首项。
  const selectedIndex = Math.max(
    0,
    data.days.findIndex((day) => day.date === selectedDate),
  );

  const selected = data.days[selectedIndex];

  const dateLabel = formatTrendDate(language, selected.date);

  // 比较日期合法但缺测时，仍显示该日期，差额为“—”；日期本身不存在时两项均为“—”。
  const comparisonDateLabel = formatTrendDate(
    language,
    trendComparisonDate(selected.date, data.period),
  );

  return {
    data,
    unit,
    weightUnit: settings.weightUnit,
    language,
    labels,
    selectedIndex,
    selectedDate: selected.date,
    date: dateLabel,
    morning: `${text.morning} ${formatTrendMeasurement(settings, unit, selected.morning)}`,
    evening: `${text.evening} ${formatTrendMeasurement(settings, unit, selected.evening)}`,
    high: `${labels.high} ${formatTrendMeasurement(settings, unit, data.maximum)}`,
    low: `${labels.low} ${formatTrendMeasurement(settings, unit, data.minimum)}`,
    average: formatTrendWeight(settings, data.morningAverage),

    target: text.goal.replace(
      '{value}',
      formatTrendMeasurement(settings, unit, settings.goalWeightGrams),
    ),

    range: `${data.range.start.slice(5).replace('-', '/')}-${data.range.end.slice(5).replace('-', '/')}`,

    // 顺序即图下两行的阅读顺序：晨重 / 晨重同期差额，晚重 / 晚重同期差额。
    // key 保留时段语义，供 TrendDetails 统一使用晨橙、晚蓝，颜色不表示增减或好坏。
    metrics: [
      {
        key: 'morning',
        label: text.morning,
        date: dateLabel,
        value: formatTrendMeasurement(settings, unit, selected.morning),
      },

      {
        key: 'morningChange',
        label: labels.comparison,
        date: comparisonDateLabel,
        value: formatTrendDifference(settings, unit, selected.morningChange),
      },

      {
        key: 'evening',
        label: text.evening,
        date: dateLabel,
        value: formatTrendMeasurement(settings, unit, selected.evening),
      },

      {
        key: 'eveningChange',
        label: labels.comparison,
        date: comparisonDateLabel,
        value: formatTrendDifference(settings, unit, selected.eveningChange),
      },
    ],
  };
}

export type TrendPresentation = ReturnType<typeof presentTrend>;
