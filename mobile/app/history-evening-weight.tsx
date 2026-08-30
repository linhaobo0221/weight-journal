import { Redirect } from 'expo-router';

import { useHistoryRecord } from '@/features/history/context/HistoryRecordContext';
import EveningWeightPage from '@/features/weight-entry/pages/EveningWeightPage';
import { routes } from '@/shared/constants/routes';

export default function HistoryEveningWeightRoute() {
  const { selectedRecord, updateSelectedWeight } = useHistoryRecord();

  if (!selectedRecord) {
    return <Redirect href={routes.history} />;
  }

  const { eveningRecord } = selectedRecord;

  return (
    <EveningWeightPage
      fallbackRoute={routes.historyDay}
      initialRecordedAt={eveningRecord?.recordedAt}
      initialWeight={eveningRecord?.weight}
      onSave={(record) => updateSelectedWeight('evening', record)}
    />
  );
}
