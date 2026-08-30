import { Redirect } from 'expo-router';

import { useHistoryRecord } from '@/features/history/context/HistoryRecordContext';
import MorningWeightPage from '@/features/weight-entry/pages/MorningWeightPage';
import { routes } from '@/shared/constants/routes';

export default function HistoryMorningWeightRoute() {
  const { selectedRecord, updateSelectedWeight } = useHistoryRecord();

  if (!selectedRecord) {
    return <Redirect href={routes.history} />;
  }

  const { morningRecord } = selectedRecord;

  return (
    <MorningWeightPage
      fallbackRoute={routes.historyDay}
      initialRecordedAt={morningRecord?.recordedAt}
      initialWeight={morningRecord?.weight}
      onSave={(record) => updateSelectedWeight('morning', record)}
    />
  );
}
