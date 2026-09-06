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
