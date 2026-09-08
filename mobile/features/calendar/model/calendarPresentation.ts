import type { RecordPeriod } from '@/features/records';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatLocalDate } from '@/shared/utils/localDate';
import { formatWeight, formatWeightDifference, type WeightUnit } from '@/shared/utils/weight';
import type { CalendarEntry, CalendarMonth } from './calendarMonth';

export type CalendarSelection = {
  data: CalendarMonth;
  period: RecordPeriod;
  date: string | null;
};

function presentCalendarExtreme(
  unit: WeightUnit,
  symbol: string,
  labels: Translations['calendar'],
  key: 'high' | 'low',
  entry: CalendarEntry | null,
) {
  return {
    key,
    label: `${labels[key]} · ${entry?.date.slice(5).replace('-', '/') ?? '—'}`,
    value: entry ? `${formatWeight(entry.grams, unit)} ${symbol}` : '—',
  };
}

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
        const delta = formatWeightDifference(entry?.difference ?? null, unit);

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
      presentCalendarExtreme(unit, symbol, labels, 'high', records.high),
      presentCalendarExtreme(unit, symbol, labels, 'low', records.low),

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

        value:
          records.change === null
            ? '—'
            : `${formatWeightDifference(records.change, unit)} ${symbol}`,
      },
    ],
  };
}

export type CalendarPresentation = ReturnType<typeof presentCalendar>;

export type CalendarCell = CalendarPresentation['weeks'][number][number];
