import type { AppLanguagePreference } from './appDataTypes';

export function resolveAppLanguage(
  languageCode: string | null | undefined,
  preference: AppLanguagePreference = 'system',
): Exclude<AppLanguagePreference, 'system'> {
  if (preference !== 'system') {
    return preference;
  }

  const baseLanguageCode = languageCode?.trim().toLowerCase().split(/[-_]/u)[0];
  return baseLanguageCode === 'zh' ? 'zh-CN' : baseLanguageCode === 'ja' ? 'ja' : 'en';
}

export function isAppLanguagePreference(value: unknown): value is AppLanguagePreference {
  return value === 'system' || value === 'zh-CN' || value === 'ja' || value === 'en';
}

export function normalizeLanguagePreference(value: unknown): AppLanguagePreference {
  if (!isAppLanguagePreference(value)) {
    throw new Error('Invalid app language preference');
  }

  return value;
}

/** Matches the existing keypad's three integer digits and single decimal place. */
export function isHeightCm(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{1,3}(?:\.\d?)?$/u.test(value) &&
    Number.isFinite(Number(value)) &&
    Number(value) > 0 &&
    Number(value) <= 999.9
  );
}

export function normalizeHeightCm(value: string | null): string | null {
  if (value === null) {
    return null;
  }

  if (typeof value !== 'string' || !isHeightCm(value.trim())) {
    throw new Error('Invalid height value');
  }

  return Number(value).toFixed(1);
}
