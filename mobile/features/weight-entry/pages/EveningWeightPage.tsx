import type { Href } from 'expo-router';

import WeightEntryPage from '@/features/weight-entry/pages/WeightEntryPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';
import type { AppLanguagePreference, AppWeightUnit } from '@/infra/app-data/appDataTypes';

type EveningWeightPageProps = {
  languagePreference: AppLanguagePreference;
  fallbackRoute?: Href;
  initialRecordedAt?: Date;
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => Promise<void> | void;
  weightUnit: AppWeightUnit;
};

export default function EveningWeightPage({
  languagePreference,
  fallbackRoute,
  initialRecordedAt,
  initialWeight,
  onSave,
  weightUnit,
}: EveningWeightPageProps) {
  return (
    <WeightEntryPage
      languagePreference={languagePreference}
      fallbackRoute={fallbackRoute}
      initialRecordedAt={initialRecordedAt}
      initialWeight={initialWeight}
      onSave={onSave}
      period="evening"
      weightUnit={weightUnit}
    />
  );
}
