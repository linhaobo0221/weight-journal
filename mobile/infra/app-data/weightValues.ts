import type { AppWeightPeriod, AppWeightUnit } from './appDataTypes';

/** Stored kg may need four decimals after lb conversion; editor input has its own precision. */
export function isStoredKilograms(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{1,3}(?:\.\d{1,4})?$/u.test(value)) return false;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 && number <= 999.9;
}

export function formatCanonicalKilograms(value: number): string {
  const normalized = value.toFixed(4).replace(/0+$/u, '').replace(/\.$/u, '');
  return normalized.includes('.') ? normalized : `${normalized}.0`;
}

export function normalizeStoredKilograms(value: string): string {
  const trimmed = value.trim();
  if (!isStoredKilograms(trimmed)) throw new Error('Invalid weight value');
  return formatCanonicalKilograms(Number(trimmed));
}

export function parsePositiveKilograms(value: string | null): number | null {
  const number = value === null ? Number.NaN : Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function isWeightUnit(value: unknown): value is AppWeightUnit {
  return value === 'jin' || value === 'kg' || value === 'lb';
}

export function normalizeWeightUnit(value: string): AppWeightUnit {
  if (!isWeightUnit(value)) throw new Error('Invalid weight unit');
  return value;
}

export function isWeightPeriod(value: unknown): value is AppWeightPeriod {
  return value === 'morning' || value === 'evening';
}
