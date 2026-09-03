import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { formatCanonicalKilograms } from '@/infra/app-data/weightValues';
import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';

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

const SINGLE_DECIMAL_WEIGHT_INPUT_PATTERN = /^\d{1,3}(?:\.\d?)?$/u;

function parseWeight(value: string | number): number {
  const numericValue = typeof value === 'number' ? value : Number(value.trim());

  if (!Number.isFinite(numericValue)) {
    throw new Error('Invalid weight value');
  }

  return numericValue;
}

export function getAvailableWeightUnits(appLocale: AppLocale): readonly AppWeightUnit[] {
  return appLocale === APP_LOCALES.CHINESE ? CHINESE_WEIGHT_UNITS : DEFAULT_WEIGHT_UNITS;
}

export function getEffectiveWeightUnit(
  storedWeightUnit: AppWeightUnit,
  appLocale: AppLocale,
): AppWeightUnit {
  return getAvailableWeightUnits(appLocale).includes(storedWeightUnit) ? storedWeightUnit : 'kg';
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
