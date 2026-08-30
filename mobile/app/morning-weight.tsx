import { useTodayRecord } from '@/features/today/context/TodayRecordContext';
import MorningWeightPage from '@/features/weight-entry/pages/MorningWeightPage';

export default function MorningWeightRoute() {
  const { morningRecord, saveMorningRecord } = useTodayRecord();

  return <MorningWeightPage initialWeight={morningRecord?.weight} onSave={saveMorningRecord} />;
}
