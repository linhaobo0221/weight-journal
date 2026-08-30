import type { Href } from 'expo-router';

import WeightEntryPage from '@/features/weight-entry/pages/WeightEntryPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';

type EveningWeightPageProps = {
  fallbackRoute?: Href;
  initialRecordedAt?: Date;
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => Promise<void> | void;
};

export default function EveningWeightPage({
  fallbackRoute,
  initialRecordedAt,
  initialWeight,
  onSave,
}: EveningWeightPageProps) {
  return (
    <WeightEntryPage
      fallbackRoute={fallbackRoute}
      initialRecordedAt={initialRecordedAt}
      initialWeight={initialWeight}
      onSave={onSave}
      period="evening"
    />
  );
}
