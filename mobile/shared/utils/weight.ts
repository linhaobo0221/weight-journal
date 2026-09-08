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

/** 只在显示单位上舍入一次，舍入为零时不显示正负号。 */
export function formatWeightDifference(grams: number | null, unit: WeightUnit): string {
  if (grams === null) {
    return '—';
  }

  const absolute = formatWeight(Math.abs(grams), unit);

  if (Number(absolute) === 0) {
    return absolute;
  }

  return `${grams < 0 ? '−' : '+'}${absolute}`;
}
