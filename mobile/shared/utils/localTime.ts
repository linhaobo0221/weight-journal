/** 提醒保存当地墙钟分钟，与界面语言或 UTC 日期偏移无关。 */
export function formatLocalTime(minuteOfDay: number): string {
  return `${String(Math.floor(minuteOfDay / 60)).padStart(2, '0')}:${String(minuteOfDay % 60).padStart(2, '0')}`;
}

/** 设备后来改变时区时，仍按记录当时的偏移显示原始当地时刻。 */
export function formatRecordedTime(timestampMs: number, utcOffsetMinutes: number): string {
  const local = new Date(timestampMs + utcOffsetMinutes * 60000);

  return formatLocalTime(local.getUTCHours() * 60 + local.getUTCMinutes());
}
