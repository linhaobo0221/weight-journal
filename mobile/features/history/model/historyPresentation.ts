import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatLocalDate } from '@/shared/utils/localDate';
import { formatWeight, formatWeightDifference, type WeightUnit } from '@/shared/utils/weight';
import type { HistoryDay, HistorySelection } from './historyMonth';

export type HistoryDateParts = {
  title: string;
  month: string;
  subtitle: string;
  selected: string;
  row: string;
};

export type HistoryRow = {
  date: string;
  dateLabel: string;
  morning: string;
  evening: string;
  delta: string;
  label: string;
};

export type HistoryCell = {
  date: string;
  day: string;
  outside: boolean;
  morning: boolean;
  evening: boolean;
  selected: boolean;
  selectable: boolean;
  label: string;
};

export type HistoryPresentation = {
  month: string;
  monthLabel: string;
  mode: HistorySelection['mode'];
  language: AppLanguage;
  copy: Translations['history'];
  unit: string;
  weekdays: string[];
  rows: HistoryRow[];
  weeks: HistoryCell[][];
  selected: { date: string; label: string; morning: string; evening: string; delta: string } | null;
  statistics: { key: string; label: string; value: string }[];
};

type PresentHistoryInput = {
  selection: HistorySelection;
  unit: WeightUnit;
  language: AppLanguage;
  copy: Translations;
  today: string;
};

type PresentHistoryRowInput = {
  unit: WeightUnit;
  language: AppLanguage;
  symbol: string;
  labels: Translations['history'];
  day: HistoryDay;
};

function formatHistoryDate(
  value: Date,
  language: AppLanguage,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(value);
}

function formatHistoryWeight(unit: WeightUnit, grams: number | null): string {
  return grams === null ? '—' : formatWeight(grams, unit);
}

function historyWeightWithUnit(symbol: string, value: string): string {
  return value === '—' ? value : `${value} ${symbol}`;
}

function historyDayDelta(unit: WeightUnit, day?: HistoryDay): string {
  return formatWeightDifference(
    day?.morning && day.evening ? day.evening.grams - day.morning.grams : null,
    unit,
  );
}

function presentHistoryRow({
  unit,
  language,
  symbol,
  labels,
  day,
}: PresentHistoryRowInput): HistoryRow {
  return {
    date: day.date,
    dateLabel: historyDateParts(day.date, language).row,
    morning: formatHistoryWeight(unit, day.morning?.grams ?? null),
    evening: formatHistoryWeight(unit, day.evening?.grams ?? null),
    delta: historyDayDelta(unit, day),

    label:
      formatLocalDate(day.date, language) +
      ', ' +
      labels.morning +
      ' ' +
      historyWeightWithUnit(symbol, formatHistoryWeight(unit, day.morning?.grams ?? null)) +
      ', ' +
      labels.evening +
      ' ' +
      historyWeightWithUnit(symbol, formatHistoryWeight(unit, day.evening?.grams ?? null)) +
      ', ' +
      labels.dailyDifference.replace(
        '{value}',
        historyWeightWithUnit(symbol, historyDayDelta(unit, day)),
      ),
  };
}

export function historyDateParts(date: string, language: AppLanguage): HistoryDateParts {
  const value = new Date(`${date}T12:00:00Z`);

  const title = formatHistoryDate(value, language, { month: 'long', day: 'numeric' });
  const weekday = formatHistoryDate(value, language, { weekday: 'short' });

  return {
    title,
    month: formatHistoryDate(value, language, { year: 'numeric', month: 'long' }),

    subtitle:
      (language === 'en' ? date.slice(0, 4) : `${date.slice(0, 4)}年`) +
      ' · ' +
      formatHistoryDate(value, language, { weekday: 'long' }),

    selected: language === 'ja' ? `${title}（${weekday}）` : `${title} · ${weekday}`,

    row:
      date.slice(5).replace('-', '/') +
      '\n' +
      formatHistoryDate(value, language, { weekday: language === 'ja' ? 'long' : 'short' }),
  };
}

export function presentHistory({
  selection,
  unit,
  language,
  copy,
  today,
}: PresentHistoryInput): HistoryPresentation {
  const { data, mode, date } = selection;
  const symbol = copy.unit.symbols[unit];
  const labels = copy.history;
  const dayMap = new Map(data.days.map((day) => [day.date, day]));

  const selectedDay = date ? dayMap.get(date) : undefined;

  return {
    month: data.month,
    monthLabel: historyDateParts(`${data.month}-01`, language).month,
    mode,
    language,
    copy: labels,
    unit: symbol,
    weekdays: copy.calendar.weekdays,

    // 补齐日期仅供展示与补录，不计入测量快照或已记录天数。
    rows: data.weeks
      .flat()
      .filter((key) => key.startsWith(`${data.month}-`) && key <= today)
      .map((key) =>
        presentHistoryRow({
          unit,
          language,
          symbol,
          labels,
          day: dayMap.get(key) ?? { date: key, morning: null, evening: null },
        }),
      ),

    weeks: data.weeks.map((week) =>
      week.map((key) => {
        const day = dayMap.get(key);
        const outside = !key.startsWith(`${data.month}-`);

        const periods = (['morning', 'evening'] as const)
          .filter((period) => day?.[period])
          .map((period) => labels[period]);

        return {
          date: key,
          day: String(Number(key.slice(-2))),
          outside,
          morning: !!day?.morning,
          evening: !!day?.evening,
          selected: key === date,
          selectable: !outside && key <= today,

          label:
            formatLocalDate(key, language) +
            ', ' +
            (periods.length
              ? labels.recordedPeriods.replace('{periods}', periods.join(' · '))
              : labels.notRecorded),
        };
      }),
    ),

    selected:
      date && date <= today
        ? {
            date,
            label: historyDateParts(date, language).selected,

            morning: labels.selectedMorning.replace(
              '{value}',
              historyWeightWithUnit(
                symbol,
                formatHistoryWeight(unit, selectedDay?.morning?.grams ?? null),
              ),
            ),

            evening: labels.selectedEvening.replace(
              '{value}',
              historyWeightWithUnit(
                symbol,
                formatHistoryWeight(unit, selectedDay?.evening?.grams ?? null),
              ),
            ),

            delta: labels.dailyDifference.replace(
              '{value}',
              historyWeightWithUnit(symbol, historyDayDelta(unit, selectedDay)),
            ),
          }
        : null,

    statistics: [
      {
        key: 'high',
        label: labels.high,
        value: historyWeightWithUnit(symbol, formatHistoryWeight(unit, data.high?.grams ?? null)),
      },

      {
        key: 'low',
        label: labels.low,
        value: historyWeightWithUnit(symbol, formatHistoryWeight(unit, data.low?.grams ?? null)),
      },

      {
        key: 'days',
        label: labels.days,

        value: (data.days.length === 1 ? labels.dayCountOne : labels.dayCount).replace(
          '{count}',
          String(data.days.length),
        ),
      },

      {
        key: 'change',
        label: labels.morningChange,
        value: historyWeightWithUnit(symbol, formatWeightDifference(data.morningChange, unit)),
      },
    ],
  };
}
