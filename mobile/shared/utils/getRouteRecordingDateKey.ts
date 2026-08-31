import { isRecordingDateKey } from '@/infra/app-data/recordingDay';

export function getRouteRecordingDateKey(value: string | string[] | undefined): string | null {
  return typeof value === 'string' && isRecordingDateKey(value) ? value : null;
}
