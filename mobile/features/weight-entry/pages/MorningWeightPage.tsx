import type { Href } from 'expo-router';

import WeightEntryPage from '@/features/weight-entry/pages/WeightEntryPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';

type MorningWeightPageProps = {
  fallbackRoute?: Href;
  initialRecordedAt?: Date;
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => Promise<void> | void;
};

export default function MorningWeightPage({
  fallbackRoute,
  initialRecordedAt,
  initialWeight,
  onSave,
}: MorningWeightPageProps) {
  return (
    <WeightEntryPage
      fallbackRoute={fallbackRoute}
      initialRecordedAt={initialRecordedAt}
      initialWeight={initialWeight}
      onSave={onSave}
      period="morning"
    />
  );
}
