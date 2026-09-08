import type { AppLanguage } from '@/shared/i18n/language';

export function localDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function isLocalDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T12:00:00Z`);

  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function previousLocalDate(key: string): string {
  return offsetDate(key, -1);
}

/** 保存的日期是当地日历标签；使用 UTC 做日历运算，避免夏令时改变日数。 */
export function offsetDate(key: string, days: number): string {
  const date = new Date(`${key}T12:00:00Z`);

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().replace(/T.*/, '');
}

export function localMonthRange(key: string): { start: string; end: string } {
  const start = `${key.slice(0, 7)}-01`;
  const end = new Date(`${start}T12:00:00Z`);

  end.setUTCMonth(end.getUTCMonth() + 1, 0);

  return { start, end: end.toISOString().slice(0, 10) };
}

/** 上下界来自四位年份的日期存储合同。 */
export function offsetMonth(month: string, direction: -1 | 1): string | null {
  const date = new Date(`${month}-01T12:00:00Z`);

  date.setUTCMonth(date.getUTCMonth() + direction);

  if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) {
    return null;
  }

  return date.toISOString().slice(0, 7);
}

/** 每周从周一开始；补齐网格的日期不创建测量记录。 */
export function monthWeeks(month: string): string[][] {
  const { start, end } = localMonthRange(`${month}-01`);
  const leading = (new Date(`${start}T12:00:00Z`).getUTCDay() + 6) % 7;
  const firstCell = offsetDate(start, -leading);
  const weekCount = Math.ceil((leading + Number(end.slice(8))) / 7);

  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => offsetDate(firstCell, week * 7 + day)),
  );
}

export function formatLocalDate(key: string, language: AppLanguage): string {
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'short', timeZone: 'UTC' }).format(
    new Date(`${key}T12:00:00Z`),
  );

  const datePart = key.replaceAll('-', '/');

  return language === 'ja' ? `${datePart}（${weekday}）` : `${datePart} · ${weekday}`;
}
