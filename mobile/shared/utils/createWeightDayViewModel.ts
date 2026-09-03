import type { AppWeightRecord, AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { AppLocale } from '@/shared/constants/translations';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';
import type { Translate } from '@/shared/hooks/useAppTranslation';

import { calculateEstimatedBmi } from './calculateEstimatedBmi';
import { formatDeviceTime } from './formatDeviceTime';
import { formatWeightDifference } from './formatWeightDifference';
import { getWeightDifferenceTone, type WeightDeltaTone } from './weightDeltaTone';
import { formatWeightValue } from './weightUnits';

type WeightPresentationContext = {
  locale: AppLocale;
  t: Translate;
  timeZone: string | null;
  weightUnit: AppWeightUnit;
};

type DayWeightRecords = {
  eveningRecord: AppWeightRecord | null;
  morningRecord: AppWeightRecord | null;
  previousEveningRecord: AppWeightRecord | null;
};

type WeightRecordViewModel = {
  estimatedBmi: string | null;
  estimatedBmiText: string;
  heightAtEntryText: string;
  timeLabel: string;
  weightKilograms: string;
  weightValue: string;
};

type WeightComparisonViewModel = { tone: WeightDeltaTone; value: string };

function createRecordViewModel(
  record: AppWeightRecord | null,
  { locale, t, timeZone, weightUnit }: WeightPresentationContext,
): WeightRecordViewModel | null {
  if (!record) return null;
  const estimatedBmi = calculateEstimatedBmi(record);
  return {
    estimatedBmi,
    estimatedBmiText:
      estimatedBmi === null
        ? t('estimatedBmi.unavailable')
        : t('estimatedBmi.value', { value: estimatedBmi }),
    heightAtEntryText:
      record.heightCmSnapshot === null
        ? t('estimatedBmi.missingHeight')
        : t('estimatedBmi.heightAtEntry', { height: record.heightCmSnapshot }),
    timeLabel: formatDeviceTime(record.recordedAt, locale, timeZone),
    weightKilograms: record.weight,
    weightValue: formatWeightValue(record.weight, weightUnit),
  };
}

function createComparison(
  later: AppWeightRecord | null,
  earlier: AppWeightRecord | null,
  weightUnit: AppWeightUnit,
): WeightComparisonViewModel {
  return {
    tone: getWeightDifferenceTone(later?.weight ?? null, earlier?.weight ?? null),
    value:
      later && earlier
        ? formatWeightDifference(later.weight, earlier.weight, weightUnit)
        : UNAVAILABLE_NUMERIC_VALUE,
  };
}

/** Current units and locale change presentation; BMI always uses each saved height snapshot. */
export function createWeightDayViewModel(
  { eveningRecord, morningRecord, previousEveningRecord }: DayWeightRecords,
  context: WeightPresentationContext,
) {
  return {
    evening: createRecordViewModel(eveningRecord, context),
    morning: createRecordViewModel(morningRecord, context),
    overnight: createComparison(morningRecord, previousEveningRecord, context.weightUnit),
    sameDay: createComparison(eveningRecord, morningRecord, context.weightUnit),
  };
}
