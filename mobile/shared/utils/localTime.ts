/** A local wall-clock preference, independent of locale and UTC date offsets. */
export function formatLocalTime(minuteOfDay: number): string {
  return `${String(Math.floor(minuteOfDay / 60)).padStart(2, '0')}:${String(minuteOfDay % 60).padStart(2, '0')}`;
}

/** Keep a measurement's original wall clock when the device later changes time zone. */
export function formatRecordedTime(timestamp: number, utcOffsetMinutes: number): string {
  const local = new Date(timestamp + utcOffsetMinutes * 60000);

  return formatLocalTime(local.getUTCHours() * 60 + local.getUTCMinutes());
}
