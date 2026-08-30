import WeightEntryPage from '@/features/weight-entry/pages/WeightEntryPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';

type EveningWeightPageProps = {
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => void;
};

export default function EveningWeightPage({ initialWeight, onSave }: EveningWeightPageProps) {
  return <WeightEntryPage initialWeight={initialWeight} onSave={onSave} period="evening" />;
}
