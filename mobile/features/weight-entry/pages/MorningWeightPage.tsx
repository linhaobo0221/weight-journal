import WeightEntryPage from '@/features/weight-entry/pages/WeightEntryPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';

type MorningWeightPageProps = {
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => void;
};

export default function MorningWeightPage({ initialWeight, onSave }: MorningWeightPageProps) {
  return <WeightEntryPage initialWeight={initialWeight} onSave={onSave} period="morning" />;
}
