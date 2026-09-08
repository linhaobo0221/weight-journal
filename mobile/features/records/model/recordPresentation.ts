import type { UserSettings } from '@/features/settings';
import type { Translations } from '@/shared/i18n/translations';
import { formatRecordedTime } from '@/shared/utils/localTime';
import { formatWeight } from '@/shared/utils/weight';
import type { RecordPeriod, WeightRecord } from './weightRecord';

export type WeightPeriodReadout = {
  recorded: boolean;
  label: string;
  value: string;
  hint: string;
  action: string;
};

/** Shared period readout uses the saved wall clock and saved height, without health categories. */
export function presentWeightPeriod(
  record: WeightRecord | null,
  period: RecordPeriod,
  settings: UserSettings,
  copy: Translations,
): WeightPeriodReadout {
  const body = copy.today[period];
  const label = period === 'morning' ? copy.today.morningRecorded : copy.today.eveningRecorded;

  return {
    recorded: record !== null,
    action: record ? copy.today.edit : copy.today.record,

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
}
