import type { UserSettings } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatLocalDate } from '@/shared/utils/localDate';
import { formatWeight } from '@/shared/utils/weight';
import { trendComparisonDate } from './trendRange';
import type { TrendData } from './trendSnapshot';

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
  const display = (grams: number | null) =>
    grams === null ? '—' : formatWeight(grams, settings.weightUnit);
  const measurement = (grams: number | null) =>
    grams === null ? '—' : `${display(grams)} ${unit}`;
  const difference = (grams: number | null) => {
    if (grams === null) return '—';
    const value = display(Math.abs(grams));
    return `${Number(value) === 0 ? '' : grams < 0 ? '−' : '+'}${value} ${unit}`;
  };
  const selectedIndex = Math.max(
    0,
    data.days.findIndex((day) => day.date === selectedDate),
  );
  const selected = data.days[selectedIndex];
  // Trend captions omit the fixed YYYY/ prefix of the shared local-date format.
  const formatDate = (date: string | null) =>
    date === null ? '—' : formatLocalDate(date, language).slice(5);
  const dateLabel = formatDate(selected.date);
  const comparisonDateLabel = formatDate(trendComparisonDate(selected.date, data.period));
  return {
    data,
    unit,
    weightUnit: settings.weightUnit,
    language,
    labels,
    selectedIndex,
    selectedDate: selected.date,
    date: dateLabel,
    morning: `${text.morning} ${measurement(selected.morning)}`,
    evening: `${text.evening} ${measurement(selected.evening)}`,
    high: `${labels.high} ${measurement(data.maximum)}`,
    low: `${labels.low} ${measurement(data.minimum)}`,
    average: display(data.morningAverage),
    target: text.goal.replace('{value}', measurement(settings.goalWeightGrams)),
    range: `${data.range.start.slice(5).replace('-', '/')}-${data.range.end.slice(5).replace('-', '/')}`,
    metrics: [
      {
        key: 'morning',
        label: text.morning,
        date: dateLabel,
        value: measurement(selected.morning),
      },
      {
        key: 'morningChange',
        label: labels.comparison,
        date: comparisonDateLabel,
        value: difference(selected.morningChange),
      },
      {
        key: 'evening',
        label: text.evening,
        date: dateLabel,
        value: measurement(selected.evening),
      },
      {
        key: 'eveningChange',
        label: labels.comparison,
        date: comparisonDateLabel,
        value: difference(selected.eveningChange),
      },
    ],
  };
}

export type TrendPresentation = ReturnType<typeof presentTrend>;
