import { type DayRecords, presentWeightPeriod, type WeightRecord } from '@/features/records';
import type { UserSettings } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatWeight, formatWeightDifference } from '@/shared/utils/weight';
import { goalProgress } from './goalProgress';

export type TodayPresentation = {
  language: AppLanguage;
  unit: string;
  periods: {
    morning: ReturnType<typeof presentWeightPeriod>;
    evening: ReturnType<typeof presentWeightPeriod>;
  };
  status: string;
  screenId: string;
  metrics: { dailyDifference: string; overnightChange: string };
  rhythm: { values: RhythmValues; labels: string[]; displays: string[]; hint: string };
  goal: { label: string; remaining: string; percent: number | null };
};

type PresentTodayInput = {
  records: DayRecords;
  settings: UserSettings;
  language: AppLanguage;
  copy: Translations;
};

type FormatTodayDifferenceInput = {
  settings: UserSettings;
  unit: string;
  later: WeightRecord | null;
  earlier: WeightRecord | null;
};

export type RhythmValues = readonly [number | null, number | null, number | null];

function formatTodayDifference({
  settings,
  unit,
  later,
  earlier,
}: FormatTodayDifferenceInput): string {
  if (!later || !earlier) {
    return '—';
  }

  return `${formatWeightDifference(later.grams - earlier.grams, settings.weightUnit)} ${unit}`;
}

/** 四态判断按晨晚记录是否存在；缺失不补零，昨晚缺测单独影响节律说明。 */
function presentTodayState(
  records: DayRecords,
  copy: Translations['today'],
): Pick<TodayPresentation, 'status' | 'screenId'> & { rhythmHint: string } {
  const hasMorningRecord = records.morning !== null;
  const hasEveningRecord = records.evening !== null;

  if (hasMorningRecord && hasEveningRecord) {
    return {
      status: copy.completeStatus,
      screenId: 'today-both-complete',
      rhythmHint: records.lastNight ? copy.completeRhythm : copy.lastNightMissing,
    };
  }

  if (hasMorningRecord) {
    return {
      status: copy.morningStatus,
      screenId: 'today-morning-recorded',
      rhythmHint: copy.eveningPending,
    };
  }

  if (hasEveningRecord) {
    return {
      status: copy.eveningStatus,
      screenId: 'today-evening-recorded',
      rhythmHint: copy.morningPending,
    };
  }

  return {
    status: copy.status.replace('{count}', '0'),
    screenId: 'today-both-unrecorded',
    rhythmHint: copy.rhythmHint,
  };
}

/** 缺测在指标与绘图入口保持为空；所有显示值从同一份记录快照派生。 */
export function presentToday({
  records,
  settings,
  language,
  copy,
}: PresentTodayInput): TodayPresentation {
  const unit = copy.unit.symbols[settings.weightUnit];

  const dayState = presentTodayState(records, copy.today);
  const goalGrams = settings.goalWeightGrams;
  const latestRecord = records.latest;

  const values: RhythmValues = [
    records.lastNight?.grams ?? null,
    records.morning?.grams ?? null,
    records.evening?.grams ?? null,
  ];

  return {
    language,
    unit,

    periods: {
      morning: presentWeightPeriod({ record: records.morning, period: 'morning', settings, copy }),
      evening: presentWeightPeriod({ record: records.evening, period: 'evening', settings, copy }),
    },

    status: dayState.status,
    screenId: dayState.screenId,

    metrics: {
      dailyDifference: formatTodayDifference({
        settings,
        unit,
        later: records.evening,
        earlier: records.morning,
      }),

      overnightChange: formatTodayDifference({
        settings,
        unit,
        later: records.morning,
        earlier: records.lastNight,
      }),
    },

    rhythm: {
      values,
      labels: [copy.today.lastNight, copy.today.thisMorning, copy.today.tonight],

      displays: values.map((value) =>
        value === null ? '—' : formatWeight(value, settings.weightUnit),
      ),

      hint: dayState.rhythmHint,
    },

    goal: {
      label:
        goalGrams === null
          ? copy.completion.unset
          : `${formatWeight(goalGrams, settings.weightUnit)} ${unit}`,

      remaining:
        goalGrams !== null && latestRecord
          ? `${formatWeight(Math.abs(latestRecord.grams - goalGrams), settings.weightUnit)} ${unit}`
          : '—',

      percent: goalProgress({
        firstGrams: records.first?.grams ?? null,
        latestGrams: latestRecord?.grams ?? null,
        goalGrams,
      }),
    },
  };
}
