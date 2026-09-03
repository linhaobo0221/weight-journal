import { useCalendars } from 'expo-localization';

/** For historical timestamps: react to device-zone changes without subscribing to minute ticks. */
export function useDeviceTimeZone(): string | null {
  const [primaryCalendar] = useCalendars();
  return primaryCalendar?.timeZone ?? null;
}
