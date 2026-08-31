import { Redirect, useLocalSearchParams } from 'expo-router';
import HistoryDayDetailPage from '@/features/history/pages/HistoryDayDetailPage';
import { routes } from '@/shared/constants/routes';
import { getRouteRecordingDateKey } from '@/shared/utils/getRouteRecordingDateKey';

export default function HistoryDayRoute() {
  const params = useLocalSearchParams<{ dateKey?: string | string[] }>();
  const dateKey = getRouteRecordingDateKey(params.dateKey);

  return dateKey ? <HistoryDayDetailPage dateKey={dateKey} /> : <Redirect href={routes.history} />;
}
