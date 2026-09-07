import { type DayRecords, presentWeightPeriod, type RecordPeriod } from '@/features/records';
import type { UserSettings } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatWeightDifference } from '@/shared/utils/weight';
import { historyDateParts } from './historyPresentation';

export function presentHistoryDay(
  records: DayRecords,
  settings: UserSettings,
  language: AppLanguage,
  copy: Translations,
) {
  const unit = copy.unit.symbols[settings.weightUnit];
  const period = (key: RecordPeriod) => {
    const value = presentWeightPeriod(records[key], key, settings, copy);
    return records[key] ? value : { ...value, hint: copy.history.notRecorded };
  };
  const difference = (later: number | undefined, earlier: number | undefined) =>
    later === undefined || earlier === undefined
      ? '—'
      : `${formatWeightDifference(later - earlier, settings.weightUnit)} ${unit}`;
  return {
    ...historyDateParts(records.date, language),
    date: records.date,
    unit,
    empty: !records.morning && !records.evening,
    periods: { morning: period('morning'), evening: period('evening') },
    dailyDifference: difference(records.evening?.grams, records.morning?.grams),
    overnightChange: difference(records.morning?.grams, records.lastNight?.grams),
  };
}
