import type { UserSettings } from '@/features/settings';
import type { Translations } from '@/shared/i18n/translations';
import { formatRecordedTime } from '@/shared/utils/localTime';
import { formatWeight } from '@/shared/utils/weight';
import type { RecordPeriod, WeightRecord } from './weightRecord';

type PresentWeightPeriodInput = {
  record: WeightRecord | null;
  period: RecordPeriod;
  settings: UserSettings;
  copy: Translations;
};

export type WeightPeriodReadout = {
  recorded: boolean;
  label: string;
  value: string;
  hint: string;
  action: string;
};

/** 共用晨晚读数使用已保存的当地时刻和身高，不附加健康类别。 */
export function presentWeightPeriod({
  record,
  period,
  settings,
  copy,
}: PresentWeightPeriodInput): WeightPeriodReadout {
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
