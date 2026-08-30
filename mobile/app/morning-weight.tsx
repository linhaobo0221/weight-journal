import { useCallback, useRef } from 'react';

import { useTodayRecord } from '@/features/today/context/TodayRecordContext';
import MorningWeightPage from '@/features/weight-entry/pages/MorningWeightPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';

export default function MorningWeightRoute() {
  const { morningRecord, recordingDateKey, saveMorningRecord } = useTodayRecord();
  const entrySnapshot = useRef({ morningRecord, recordingDateKey }).current;
  const handleSave = useCallback(
    (record: WeightEntrySavePayload) => saveMorningRecord(record, entrySnapshot.recordingDateKey),
    [entrySnapshot.recordingDateKey, saveMorningRecord],
  );

  return (
    <MorningWeightPage
      initialRecordedAt={entrySnapshot.morningRecord?.recordedAt}
      initialWeight={entrySnapshot.morningRecord?.weight}
      onSave={handleSave}
    />
  );
}
