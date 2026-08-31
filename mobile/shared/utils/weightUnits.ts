import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';

const CHINESE_WEIGHT_UNITS = ['kg', 'jin', 'lb'] as const satisfies readonly AppWeightUnit[];
const DEFAULT_WEIGHT_UNITS = ['kg', 'lb'] as const satisfies readonly AppWeightUnit[];

const KILOGRAMS_PER_UNIT: Record<AppWeightUnit, number> = {
  jin: 0.5,
  kg: 1,
  lb: 0.45359237,
};

const UNIT_SYMBOLS: Record<AppWeightUnit, string> = {
  jin: '斤',
  kg: 'kg',
  lb: 'lb',
};

const EMBEDDED_KILOGRAM_PATTERN = /([+−-]?)(\d+(?:\.\d+)?)\s*kg/gu;
const SINGLE_DECIMAL_WEIGHT_INPUT_PATTERN = /^\d{1,3}(?:\.\d?)?$/u;

function parseWeight(value: string | number): number {
  const numericValue = typeof value === 'number' ? value : Number(value.trim());

  if (!Number.isFinite(numericValue)) {
    throw new Error('Invalid weight value');
  }

  return numericValue;
}

function formatCanonicalKilograms(value: number): string {
  const normalizedValue = value.toFixed(4).replace(/0+$/u, '').replace(/\.$/u, '');
  return normalizedValue.includes('.') ? normalizedValue : `${normalizedValue}.0`;
}

function getLanguageCodeBase(languageCode: string | null | undefined): string | null {
  return languageCode?.trim().toLowerCase().split(/[-_]/u)[0] ?? null;
}

export function getAvailableWeightUnits(
  systemLanguageCode: string | null | undefined,
): readonly AppWeightUnit[] {
  return getLanguageCodeBase(systemLanguageCode) === 'zh'
    ? CHINESE_WEIGHT_UNITS
    : DEFAULT_WEIGHT_UNITS;
}

export function getEffectiveWeightUnit(
  storedWeightUnit: AppWeightUnit,
  systemLanguageCode: string | null | undefined,
): AppWeightUnit {
  return getAvailableWeightUnits(systemLanguageCode).includes(storedWeightUnit)
    ? storedWeightUnit
    : 'kg';
}

export function getWeightUnitSymbol(weightUnit: AppWeightUnit): string {
  return UNIT_SYMBOLS[weightUnit];
}

export function convertDisplayWeightToKilograms(
  displayWeight: string,
  weightUnit: AppWeightUnit,
): string {
  const numericWeight = parseWeight(displayWeight);

  if (numericWeight <= 0) {
    throw new Error('Invalid weight value');
  }

  return formatCanonicalKilograms(numericWeight * KILOGRAMS_PER_UNIT[weightUnit]);
}

export function isValidDisplayWeightInput(
  displayWeight: string,
  weightUnit: AppWeightUnit,
): boolean {
  if (!SINGLE_DECIMAL_WEIGHT_INPUT_PATTERN.test(displayWeight)) {
    return false;
  }

  try {
    return Number(convertDisplayWeightToKilograms(displayWeight, weightUnit)) <= 999.9;
  } catch {
    return false;
  }
}

export function formatWeightValue(kilograms: string | number, weightUnit: AppWeightUnit): string {
  const numericKilograms = parseWeight(kilograms);
  return (numericKilograms / KILOGRAMS_PER_UNIT[weightUnit]).toFixed(1);
}

export function formatWeightWithUnit(
  kilograms: string | number,
  weightUnit: AppWeightUnit,
): string {
  return `${formatWeightValue(kilograms, weightUnit)} ${getWeightUnitSymbol(weightUnit)}`;
}

export function formatWeightAxisValue(
  kilograms: string | number,
  weightUnit: AppWeightUnit,
): string {
  return String(Number(formatWeightValue(kilograms, weightUnit)));
}

export function formatWeightDelta(
  kilogramDelta: string | number,
  weightUnit: AppWeightUnit,
): string {
  const numericDelta = parseWeight(kilogramDelta);
  const sign = numericDelta > 0 ? '+' : numericDelta < 0 ? '−' : '';
  const displayDelta = Math.abs(numericDelta) / KILOGRAMS_PER_UNIT[weightUnit];

  return `${sign}${displayDelta.toFixed(1)} ${getWeightUnitSymbol(weightUnit)}`;
}

export function formatEmbeddedKilogramText(text: string, weightUnit: AppWeightUnit): string {
  return text.replace(EMBEDDED_KILOGRAM_PATTERN, (_match, sign: string, magnitude: string) => {
    const normalizedSign = sign === '−' || sign === '-' ? '−' : sign;
    return `${normalizedSign}${formatWeightValue(magnitude, weightUnit)} ${getWeightUnitSymbol(
      weightUnit,
    )}`;
  });
}
