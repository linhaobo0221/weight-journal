import type { DayRecords, RecordPeriod, WeightRecord } from '@/features/records';
import type { UserSettings } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatRecordedTime } from '@/shared/utils/localTime';
import { formatWeight } from '@/shared/utils/weight';
import { goalProgress } from './goalProgress';

export type PeriodPresentation = { recorded: boolean; label: string; value: string; hint: string };
export type RhythmValues = readonly [number | null, number | null, number | null];

/** Missing measurements remain absent throughout metrics and the graph gate. */
export function presentToday(
  records: DayRecords,
  settings: UserSettings,
  language: AppLanguage,
  copy: Translations,
) {
  const unit = copy.unit.symbols[settings.weightUnit];
  const period = (key: RecordPeriod): PeriodPresentation => {
    const record = records[key];
    const body = copy.today[key];
    const label = key === 'morning' ? copy.today.morningRecorded : copy.today.eveningRecorded;
    return {
      recorded: record !== null,
      label: record
        ? label.replace('{time}', formatRecordedTime(record.recordedAt, record.utcOffsetMinutes))
        : body.label,
      value: record ? formatWeight(record.grams, settings.weightUnit) : '—',
      hint: record
        ? copy.today.bmi.replace(
            '{value}',
            settings.heightCm == null
              ? '—'
              : ((record.grams * 10) / settings.heightCm ** 2).toFixed(1),
          )
        : body.hint,
    };
  };
  const difference = (later: WeightRecord | null, earlier: WeightRecord | null) => {
    if (!later || !earlier) return '—';
    const delta = later.grams - earlier.grams;
    const absolute = formatWeight(Math.abs(delta), settings.weightUnit);
    return `${Number(absolute) === 0 ? '' : delta < 0 ? '−' : '+'}${absolute} ${unit}`;
  };
  const morning = records.morning !== null;
  const evening = records.evening !== null;
  const goal = settings.goalWeightGrams;
  const latest = records.latest;
  const values: RhythmValues = [
    records.lastNight?.grams ?? null,
    records.morning?.grams ?? null,
    records.evening?.grams ?? null,
  ];
  return {
    language,
    unit,
    periods: { morning: period('morning'), evening: period('evening') },
    status:
      morning && evening
        ? copy.today.completeStatus
        : morning
          ? copy.today.morningStatus
          : evening
            ? copy.today.eveningStatus
            : copy.today.status.replace('{count}', '0'),
    screenId:
      morning && evening
        ? 'today-both-complete'
        : morning
          ? 'today-morning-recorded'
          : evening
            ? 'today-evening-recorded'
            : 'today-both-unrecorded',
    metrics: {
      dailyDifference: difference(records.evening, records.morning),
      overnightChange: difference(records.morning, records.lastNight),
    },
    rhythm: {
      values,
      labels: [copy.today.lastNight, copy.today.thisMorning, copy.today.tonight],
      displays: values.map((value) =>
        value === null ? '—' : formatWeight(value, settings.weightUnit),
      ),
      hint:
        morning && evening
          ? records.lastNight
            ? copy.today.completeRhythm
            : copy.today.lastNightMissing
          : morning
            ? copy.today.eveningPending
            : evening
              ? copy.today.morningPending
              : copy.today.rhythmHint,
    },
    goal: {
      label:
        goal === null
          ? copy.completion.unset
          : `${formatWeight(goal, settings.weightUnit)} ${unit}`,
      remaining:
        goal !== null && latest
          ? `${formatWeight(Math.abs(latest.grams - goal), settings.weightUnit)} ${unit}`
          : '—',
      percent: goalProgress(records.first?.grams ?? null, latest?.grams ?? null, goal),
    },
  };
}

export type TodayPresentation = ReturnType<typeof presentToday>;
