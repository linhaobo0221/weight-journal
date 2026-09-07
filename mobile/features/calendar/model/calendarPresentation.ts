import type { RecordPeriod } from '@/features/records';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatLocalDate } from '@/shared/utils/localDate';
import { formatWeight, type WeightUnit } from '@/shared/utils/weight';
import type { CalendarEntry, CalendarMonth } from './calendarMonth';

export type CalendarSelection = {
  data: CalendarMonth;
  period: RecordPeriod;
  date: string | null;
};

export function presentCalendar(
  selection: CalendarSelection,
  unit: WeightUnit,
  language: AppLanguage,
  copy: Translations,
) {
  const { data, period, date } = selection;
  const records = data.periods[period];
  const symbol = copy.unit.symbols[unit];
  const labels = copy.calendar;
  const entryMap = new Map(records.entries.map((entry) => [entry.date, entry]));
  const difference = (grams: number | null) => {
    if (grams === null) return '—';
    const absolute = formatWeight(Math.abs(grams), unit);
    return `${Number(absolute) === 0 ? '' : grams < 0 ? '−' : '+'}${absolute}`;
  };
  const extreme = (key: 'high' | 'low', entry: CalendarEntry | null) => ({
    key,
    label: `${labels[key]} · ${entry?.date.slice(5).replace('-', '/') ?? '—'}`,
    value: entry ? `${formatWeight(entry.grams, unit)} ${symbol}` : '—',
  });
  return {
    month: data.month,
    monthLabel: data.month.replace('-', '/'),
    language,
    period,
    copy: labels,
    selectedDate: date,
    empty: records.entries.length === 0,
    comparison: labels.comparison[period].replace('{unit}', symbol),
    weeks: data.weeks.map((week) =>
      week.map((key) => {
        const entry = entryMap.get(key);
        const weight = entry ? formatWeight(entry.grams, unit) : null;
        const delta = difference(entry?.difference ?? null);
        return {
          date: key,
          day: String(Number(key.slice(-2))),
          outside: !key.startsWith(data.month),
          weight,
          delta,
          label: entry
            ? `${formatLocalDate(key, language)}, ${labels.period[period]}, ${labels.cellChange.replace('{value}', delta === '—' ? delta : `${delta} ${symbol}`)}, ${weight} ${symbol}`
            : formatLocalDate(key, language),
        };
      }),
    ),
    statistics: [
      extreme('high', records.high),
      extreme('low', records.low),
      {
        key: 'days',
        label: labels.days,
        value: (records.entries.length === 1 ? labels.dayCountOne : labels.dayCount).replace(
          '{count}',
          String(records.entries.length),
        ),
      },
      {
        key: 'change',
        label: labels.change,
        value: records.change === null ? '—' : `${difference(records.change)} ${symbol}`,
      },
    ],
  };
}

export type CalendarPresentation = ReturnType<typeof presentCalendar>;
export type CalendarCell = CalendarPresentation['weeks'][number][number];
