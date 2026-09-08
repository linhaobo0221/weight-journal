export const weightUnits = ['kg', 'jin', 'lb'] as const;

export type WeightUnit = (typeof weightUnits)[number];

export const gramsPerWeightUnit: Record<WeightUnit, number> = {
  kg: 1000,
  jin: 500,
  lb: 453.59237,
};

export function formatWeight(grams: number, unit: WeightUnit): string {
  return (grams / gramsPerWeightUnit[unit]).toFixed(1);
}

/** Round once in the display unit; a rounded zero has no sign. */
export function formatWeightDifference(grams: number | null, unit: WeightUnit): string {
  if (grams === null) return '—';

  const absolute = formatWeight(Math.abs(grams), unit);

  return `${Number(absolute) === 0 ? '' : grams < 0 ? '−' : '+'}${absolute}`;
}
