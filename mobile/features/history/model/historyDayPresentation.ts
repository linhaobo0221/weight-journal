import { type DayRecords, presentWeightPeriod, type RecordPeriod } from '@/features/records';
import type { UserSettings } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatWeightDifference } from '@/shared/utils/weight';
import { historyDateParts } from './historyPresentation';

export type HistoryDayPresentation = ReturnType<typeof historyDateParts> & {
  date: string;
  unit: string;
  empty: boolean;
  periods: Record<RecordPeriod, ReturnType<typeof presentWeightPeriod>>;
  dailyDifference: string;
  overnightChange: string;
};

type PresentHistoryDayInput = {
  records: DayRecords;
  settings: UserSettings;
  language: AppLanguage;
  copy: Translations;
};

type FormatHistoryDayDifferenceInput = {
  settings: UserSettings;
  unit: string;
  laterGrams: number | undefined;
  earlierGrams: number | undefined;
};

type PresentHistoryPeriodInput = {
  records: DayRecords;
  settings: UserSettings;
  copy: Translations;
  key: RecordPeriod;
};

function presentHistoryPeriod({
  records,
  settings,
  copy,
  key,
}: PresentHistoryPeriodInput): ReturnType<typeof presentWeightPeriod> {
  const value = presentWeightPeriod({ record: records[key], period: key, settings, copy });

  return records[key] ? value : { ...value, hint: copy.history.notRecorded };
}

function formatHistoryDayDifference({
  settings,
  unit,
  laterGrams,
  earlierGrams,
}: FormatHistoryDayDifferenceInput): string {
  return laterGrams === undefined || earlierGrams === undefined
    ? '—'
    : `${formatWeightDifference(laterGrams - earlierGrams, settings.weightUnit)} ${unit}`;
}

export function presentHistoryDay({
  records,
  settings,
  language,
  copy,
}: PresentHistoryDayInput): HistoryDayPresentation {
  const unit = copy.unit.symbols[settings.weightUnit];

  return {
    ...historyDateParts(records.date, language),
    date: records.date,
    unit,
    empty: !records.morning && !records.evening,

    periods: {
      morning: presentHistoryPeriod({ records, settings, copy, key: 'morning' }),
      evening: presentHistoryPeriod({ records, settings, copy, key: 'evening' }),
    },

    dailyDifference: formatHistoryDayDifference({
      settings,
      unit,
      laterGrams: records.evening?.grams,
      earlierGrams: records.morning?.grams,
    }),

    overnightChange: formatHistoryDayDifference({
      settings,
      unit,
      laterGrams: records.morning?.grams,
      earlierGrams: records.lastNight?.grams,
    }),
  };
}
