import { type DayRecords, presentWeightPeriod, type RecordPeriod } from '@/features/records';
import type { UserSettings } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatWeightDifference } from '@/shared/utils/weight';
import { historyDateParts } from './historyPresentation';

function presentHistoryPeriod(
  records: DayRecords,
  settings: UserSettings,
  copy: Translations,
  key: RecordPeriod,
) {
  const value = presentWeightPeriod(records[key], key, settings, copy);

  return records[key] ? value : { ...value, hint: copy.history.notRecorded };
}

function formatHistoryDayDifference(
  settings: UserSettings,
  unit: string,
  later: number | undefined,
  earlier: number | undefined,
) {
  return later === undefined || earlier === undefined
    ? '—'
    : `${formatWeightDifference(later - earlier, settings.weightUnit)} ${unit}`;
}

export function presentHistoryDay(
  records: DayRecords,
  settings: UserSettings,
  language: AppLanguage,
  copy: Translations,
) {
  const unit = copy.unit.symbols[settings.weightUnit];

  return {
    ...historyDateParts(records.date, language),
    date: records.date,
    unit,
    empty: !records.morning && !records.evening,

    periods: {
      morning: presentHistoryPeriod(records, settings, copy, 'morning'),
      evening: presentHistoryPeriod(records, settings, copy, 'evening'),
    },

    dailyDifference: formatHistoryDayDifference(
      settings,
      unit,
      records.evening?.grams,
      records.morning?.grams,
    ),

    overnightChange: formatHistoryDayDifference(
      settings,
      unit,
      records.morning?.grams,
      records.lastNight?.grams,
    ),
  };
}
