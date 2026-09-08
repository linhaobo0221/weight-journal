import { formatWeight, type WeightUnit } from '@/shared/utils/weight';

// Figma 的显示示例不属于用户体重记录。
const exampleGrams = 62100;

export function getWeightPreview(unit: WeightUnit): string {
  return formatWeight(exampleGrams, unit);
}
