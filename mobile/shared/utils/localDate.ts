import type { AppLanguage } from '@/shared/i18n/language';

export function localDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function isLocalDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function previousLocalDate(key: string): string {
  // The stored key is already a local calendar day. UTC arithmetic avoids later time-zone changes.
  const date = new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export function formatLocalDate(key: string, language: AppLanguage): string {
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'short', timeZone: 'UTC' }).format(
    new Date(`${key}T12:00:00Z`),
  );
  const datePart = key.replaceAll('-', '/');
  return language === 'ja' ? `${datePart}（${weekday}）` : `${datePart} · ${weekday}`;
}
