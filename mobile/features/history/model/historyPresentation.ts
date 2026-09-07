import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatLocalDate } from '@/shared/utils/localDate';
import { formatWeight, formatWeightDifference, type WeightUnit } from '@/shared/utils/weight';
import type { HistoryDay, HistorySelection } from './historyMonth';

export function historyDateParts(date: string, language: AppLanguage) {
  const value = new Date(`${date}T12:00:00Z`);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(value);
  const title = format({ month: 'long', day: 'numeric' });
  const weekday = format({ weekday: 'short' });
  return {
    title,
    month: format({ year: 'numeric', month: 'long' }),
    subtitle:
      (language === 'en' ? date.slice(0, 4) : `${date.slice(0, 4)}年`) +
      ' · ' +
      format({ weekday: 'long' }),
    selected: language === 'ja' ? `${title}（${weekday}）` : `${title} · ${weekday}`,
    row:
      date.slice(5).replace('-', '/') +
      '\n' +
      format({ weekday: language === 'ja' ? 'long' : 'short' }),
  };
}

export function presentHistory(
  selection: HistorySelection,
  unit: WeightUnit,
  language: AppLanguage,
  copy: Translations,
  today: string,
) {
  const { data, mode, date } = selection;
  const symbol = copy.unit.symbols[unit];
  const labels = copy.history;
  const dayMap = new Map(data.days.map((day) => [day.date, day]));
  const number = (grams: number | null) => (grams === null ? '—' : formatWeight(grams, unit));
  const withUnit = (value: string) => (value === '—' ? value : `${value} ${symbol}`);
  const delta = (day?: HistoryDay) =>
    formatWeightDifference(
      day?.morning && day.evening ? day.evening.grams - day.morning.grams : null,
      unit,
    );
  const reading = (day: HistoryDay) => ({
    date: day.date,
    dateLabel: historyDateParts(day.date, language).row,
    morning: number(day.morning?.grams ?? null),
    evening: number(day.evening?.grams ?? null),
    delta: delta(day),
    label:
      formatLocalDate(day.date, language) +
      ', ' +
      labels.morning +
      ' ' +
      withUnit(number(day.morning?.grams ?? null)) +
      ', ' +
      labels.evening +
      ' ' +
      withUnit(number(day.evening?.grams ?? null)) +
      ', ' +
      labels.dailyDifference.replace('{value}', withUnit(delta(day))),
  });
  const selectedDay = date ? dayMap.get(date) : undefined;
  return {
    month: data.month,
    monthLabel: historyDateParts(`${data.month}-01`, language).month,
    mode,
    language,
    copy: labels,
    unit: symbol,
    weekdays: copy.calendar.weekdays,
    // Calendar placeholders stay out of the measurement snapshot and recorded-day count.
    rows: data.weeks
      .flat()
      .filter((key) => key.startsWith(`${data.month}-`) && key <= today)
      .map((key) => reading(dayMap.get(key) ?? { date: key, morning: null, evening: null })),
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
              withUnit(number(selectedDay?.morning?.grams ?? null)),
            ),
            evening: labels.selectedEvening.replace(
              '{value}',
              withUnit(number(selectedDay?.evening?.grams ?? null)),
            ),
            delta: labels.dailyDifference.replace('{value}', withUnit(delta(selectedDay))),
          }
        : null,
    statistics: [
      { key: 'high', label: labels.high, value: withUnit(number(data.high?.grams ?? null)) },
      { key: 'low', label: labels.low, value: withUnit(number(data.low?.grams ?? null)) },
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
        value: withUnit(formatWeightDifference(data.morningChange, unit)),
      },
    ],
  };
}
export type HistoryPresentation = ReturnType<typeof presentHistory>;
export type HistoryCell = HistoryPresentation['weeks'][number][number];
