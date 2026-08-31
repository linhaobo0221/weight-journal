import { Redirect, useLocalSearchParams } from 'expo-router';
import PersistedWeightEntryPage from '@/features/weight-entry/pages/PersistedWeightEntryPage';
import { routes } from '@/shared/constants/routes';
import { getRouteRecordingDateKey } from '@/shared/utils/getRouteRecordingDateKey';

export default function MorningWeightRoute() {
  const params = useLocalSearchParams<{ dateKey?: string | string[] }>();
  const dateKey = getRouteRecordingDateKey(params.dateKey);

  if (!dateKey) {
    return <Redirect href={routes.today} />;
  }

  return (
    <PersistedWeightEntryPage dateKey={dateKey} fallbackRoute={routes.today} period="morning" />
  );
}
