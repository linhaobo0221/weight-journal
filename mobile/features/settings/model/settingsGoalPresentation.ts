import { type DayRecords, goalProgress } from '@/features/records';
import type { Translations } from '@/shared/i18n/translations';
import { formatWeight, type WeightUnit } from '@/shared/utils/weight';

type Input = {
  readonly goalGrams: number | null;
  readonly weightUnit: WeightUnit;
  readonly records: DayRecords | null;
  readonly copy: Translations;
};

export type SettingsGoalPresentation = {
  readonly context: string;
  readonly remaining: string;
  readonly percent: number | null;
};

function measurement(grams: number | null, unit: WeightUnit, symbol: string): string {
  if (grams === null) {
    return '—';
  }

  return `${formatWeight(grams, unit)} ${symbol}`;
}

/** 当前和起点均取真实记录；清空草稿只移除目标派生值，不捏造体重或进度。 */
export function presentSettingsGoal({
  goalGrams,
  weightUnit,
  records,
  copy,
}: Input): SettingsGoalPresentation {
  const firstGrams = records?.first?.grams ?? null;
  const latestGrams = records?.latest?.grams ?? null;
  const unit = copy.unit.symbols[weightUnit];

  const first = measurement(firstGrams, weightUnit, unit);
  const latest = measurement(latestGrams, weightUnit, unit);

  const remainingGrams =
    latestGrams === null || goalGrams === null ? null : Math.abs(latestGrams - goalGrams);

  return {
    context: copy.settingsGoal.context.replace('{current}', latest).replace('{starting}', first),
    remaining: measurement(remainingGrams, weightUnit, unit),
    percent: goalProgress({ firstGrams, latestGrams, goalGrams }),
  };
}
