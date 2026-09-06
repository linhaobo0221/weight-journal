export function parseReminderTime(hour: string, minute: string): number | null {
  const hh = hour.normalize('NFKC').trim();
  const mm = minute.normalize('NFKC').trim();
  if (!/^\d{1,2}$/.test(hh) || !/^\d{1,2}$/.test(mm)) return null;
  const hours = Number(hh);
  const minutes = Number(mm);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}
