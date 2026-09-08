import { type DayRecords, presentWeightPeriod, type WeightRecord } from '@/features/records';
import type { UserSettings } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatWeight, formatWeightDifference } from '@/shared/utils/weight';
import { goalProgress } from './goalProgress';

export type RhythmValues = readonly [number | null, number | null, number | null];

function formatTodayDifference(
  settings: UserSettings,
  unit: string,
  later: WeightRecord | null,
  earlier: WeightRecord | null,
) {
  if (!later || !earlier) return '—';

  return `${formatWeightDifference(later.grams - earlier.grams, settings.weightUnit)} ${unit}`;
}

/** Missing measurements remain absent throughout metrics and the graph gate. */
export function presentToday(
  records: DayRecords,
  settings: UserSettings,
  language: AppLanguage,
  copy: Translations,
) {
  const unit = copy.unit.symbols[settings.weightUnit];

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

    periods: {
      morning: presentWeightPeriod(records.morning, 'morning', settings, copy),
      evening: presentWeightPeriod(records.evening, 'evening', settings, copy),
    },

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
      dailyDifference: formatTodayDifference(settings, unit, records.evening, records.morning),
      overnightChange: formatTodayDifference(settings, unit, records.morning, records.lastNight),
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
