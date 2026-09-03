import type { Href } from 'expo-router';

import WeightEntryPage from '@/features/weight-entry/pages/WeightEntryPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';
import type { AppLanguagePreference, AppWeightUnit } from '@/infra/app-data/appDataTypes';

type MorningWeightPageProps = {
  languagePreference: AppLanguagePreference;
  fallbackRoute?: Href;
  initialRecordedAt?: Date;
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => Promise<void> | void;
  weightUnit: AppWeightUnit;
};

export default function MorningWeightPage({
  languagePreference,
  fallbackRoute,
  initialRecordedAt,
  initialWeight,
  onSave,
  weightUnit,
}: MorningWeightPageProps) {
  return (
    <WeightEntryPage
      languagePreference={languagePreference}
      fallbackRoute={fallbackRoute}
      initialRecordedAt={initialRecordedAt}
      initialWeight={initialWeight}
      onSave={onSave}
      period="morning"
      weightUnit={weightUnit}
    />
  );
}
