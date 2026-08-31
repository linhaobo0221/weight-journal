import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { formatWeightDelta } from '@/shared/utils/weightUnits';

export function formatWeightDifference(
  laterWeight: string,
  earlierWeight: string,
  weightUnit: AppWeightUnit = 'kg',
): string {
  const laterValue = Number(laterWeight);
  const earlierValue = Number(earlierWeight);

  if (!Number.isFinite(laterValue) || !Number.isFinite(earlierValue)) {
    return formatWeightDelta(0, weightUnit);
  }

  return formatWeightDelta(laterValue - earlierValue, weightUnit);
}
