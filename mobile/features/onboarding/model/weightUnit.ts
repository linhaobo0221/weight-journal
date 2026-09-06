import { formatWeight, type WeightUnit } from '@/shared/utils/weight';

// Figma's display example is not a user weight record.
const exampleGrams = 62100;

export function getWeightPreview(unit: WeightUnit): string {
  return formatWeight(exampleGrams, unit);
}
