import { useTodayRecord } from '@/features/today/context/TodayRecordContext';
import EveningWeightPage from '@/features/weight-entry/pages/EveningWeightPage';

export default function EveningWeightRoute() {
  const { eveningRecord, saveEveningRecord } = useTodayRecord();

  return <EveningWeightPage initialWeight={eveningRecord?.weight} onSave={saveEveningRecord} />;
}
