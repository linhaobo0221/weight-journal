import type { AppGoalProgressSnapshot, AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { Translate } from '@/shared/hooks/useAppTranslation';
import { calculateGoalWeightProgress } from '@/shared/utils/calculateGoalWeightProgress';
import { formatWeightWithUnit } from '@/shared/utils/weightUnits';

export function createTodayGoalViewModel(
  { firstWeightRecord, latestWeightRecord, settings: { targetWeight } }: AppGoalProgressSnapshot,
  weightUnit: AppWeightUnit,
  t: Translate,
) {
  const progress = calculateGoalWeightProgress({
    currentWeight: latestWeightRecord?.weight ?? null,
    startWeight: firstWeightRecord?.weight ?? null,
    targetWeight,
  });
  const goalStatusText =
    targetWeight === null
      ? t('today.setGoalWeight')
      : progress.remainingKilograms === null
        ? t('today.goalProgressWaitingForRecord')
        : progress.isReached
          ? t('today.goalReached')
          : `${t('today.goalRemainingLabel')}${formatWeightWithUnit(progress.remainingKilograms, weightUnit)}`;

  return {
    goalProgressPercent: progress.progressPercent,
    goalProgressValue:
      progress.progressPercent === null
        ? t('today.goalProgressUnavailable')
        : `${progress.progressPercent}%`,
    goalStatusText,
    goalWeightValue:
      targetWeight === null
        ? t('targetWeight.unset')
        : formatWeightWithUnit(targetWeight, weightUnit),
  };
}
