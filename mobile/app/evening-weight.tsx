import { useCallback, useRef } from 'react';

import { useTodayRecord } from '@/features/today/context/TodayRecordContext';
import EveningWeightPage from '@/features/weight-entry/pages/EveningWeightPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';

export default function EveningWeightRoute() {
  const { eveningRecord, recordingDateKey, saveEveningRecord } = useTodayRecord();
  const entrySnapshot = useRef({ eveningRecord, recordingDateKey }).current;
  const handleSave = useCallback(
    (record: WeightEntrySavePayload) => saveEveningRecord(record, entrySnapshot.recordingDateKey),
    [entrySnapshot.recordingDateKey, saveEveningRecord],
  );

  return (
    <EveningWeightPage
      initialRecordedAt={entrySnapshot.eveningRecord?.recordedAt}
      initialWeight={entrySnapshot.eveningRecord?.weight}
      onSave={handleSave}
    />
  );
}
