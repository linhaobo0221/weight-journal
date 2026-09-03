import type { AppGoalProgressSnapshot, AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { Translate } from '@/shared/hooks/useAppTranslation';
import { calculateGoalWeightProgress } from '@/shared/utils/calculateGoalWeightProgress';
import { formatWeightWithUnit } from '@/shared/utils/weightUnits';

export function createSettingsGoalViewModel(
  { firstWeightRecord, latestWeightRecord, settings: { targetWeight } }: AppGoalProgressSnapshot,
  weightUnit: AppWeightUnit,
  t: Translate,
) {
  const currentWeightText = latestWeightRecord
    ? formatWeightWithUnit(latestWeightRecord.weight, weightUnit)
    : t('targetWeight.noCurrentWeight');
  const targetWeightText =
    targetWeight === null
      ? t('targetWeight.unset')
      : formatWeightWithUnit(targetWeight, weightUnit);
  const progress = calculateGoalWeightProgress({
    currentWeight: latestWeightRecord?.weight ?? null,
    startWeight: firstWeightRecord?.weight ?? null,
    targetWeight,
  });
  const goalProgressText =
    progress.progressPercent === null
      ? t('settings.progressUnavailable')
      : `${progress.progressPercent}%`;
  const goalRemainingText =
    targetWeight === null
      ? `${t('settings.remaining')} ${t('targetWeight.unset')}`
      : progress.remainingKilograms === null
        ? t('settings.recordWeightToCalculate')
        : progress.isReached
          ? t('settings.goalReached')
          : `${t('settings.remaining')} ${formatWeightWithUnit(progress.remainingKilograms, weightUnit)}`;
  const goalAccessibilityLabel =
    targetWeight === null
      ? `${t('targetWeight.title')}, ${t('settings.currentWeight')} ${currentWeightText}, ${t('settings.targetWeight')} ${targetWeightText}, ${t('settings.setTargetToTrack')}, ${t('settings.edit')}`
      : `${t('targetWeight.title')}, ${t('settings.currentWeight')} ${currentWeightText}, ${t('settings.targetWeight')} ${targetWeightText}, ${t('settings.completed')} ${goalProgressText}, ${goalRemainingText}, ${t('settings.edit')}`;
  return {
    currentWeightText,
    targetWeightText,
    goalAccessibilityLabel,
    goalProgressPercent: progress.progressPercent,
    goalProgressText,
    goalRemainingText,
  };
}
