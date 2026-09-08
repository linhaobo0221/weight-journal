import type { RecordPeriod } from '@/features/records';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatLocalDate } from '@/shared/utils/localDate';
import { formatWeight, formatWeightDifference, type WeightUnit } from '@/shared/utils/weight';
import type { CalendarEntry, CalendarMonth } from './calendarMonth';

export type CalendarCell = {
  date: string;
  day: string;
  outside: boolean;
  weight: string | null;
  delta: string;
  label: string;
};

export type CalendarPresentation = {
  month: string;
  monthLabel: string;
  language: AppLanguage;
  period: RecordPeriod;
  copy: Translations['calendar'];
  selectedDate: string | null;
  empty: boolean;
  comparison: string;
  weeks: CalendarCell[][];
  statistics: { key: string; label: string; value: string }[];
};

type PresentCalendarInput = {
  selection: CalendarSelection;
  unit: WeightUnit;
  language: AppLanguage;
  copy: Translations;
};

type PresentCalendarExtremeInput = {
  unit: WeightUnit;
  symbol: string;
  labels: Translations['calendar'];
  key: 'high' | 'low';
  entry: CalendarEntry | null;
};

export type CalendarSelection = {
  data: CalendarMonth;
  period: RecordPeriod;
  date: string | null;
};

function presentCalendarExtreme({
  unit,
  symbol,
  labels,
  key,
  entry,
}: PresentCalendarExtremeInput): { key: 'high' | 'low'; label: string; value: string } {
  return {
    key,
    label: `${labels[key]} · ${entry?.date.slice(5).replace('-', '/') ?? '—'}`,
    value: entry ? `${formatWeight(entry.grams, unit)} ${symbol}` : '—',
  };
}

export function presentCalendar({
  selection,
  unit,
  language,
  copy,
}: PresentCalendarInput): CalendarPresentation {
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
        const differenceWithUnit = delta === '—' ? delta : `${delta} ${symbol}`;

        return {
          date: key,
          day: String(Number(key.slice(-2))),
          outside: !key.startsWith(data.month),
          weight,
          delta,

          label: entry
            ? `${formatLocalDate(key, language)}, ${labels.period[period]}, ${labels.cellChange.replace('{value}', differenceWithUnit)}, ${weight} ${symbol}`
            : formatLocalDate(key, language),
        };
      }),
    ),

    statistics: [
      presentCalendarExtreme({ unit, symbol, labels, key: 'high', entry: records.high }),
      presentCalendarExtreme({ unit, symbol, labels, key: 'low', entry: records.low }),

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
