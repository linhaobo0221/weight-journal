export type WeightDeltaTone = 'decrease' | 'increase' | 'neutral';

export function getWeightDeltaTone(delta: number | null): WeightDeltaTone {
  if (delta === null || !Number.isFinite(delta) || delta === 0) {
    return 'neutral';
  }

  return delta > 0 ? 'increase' : 'decrease';
}

export function getWeightDifferenceTone(
  laterWeight: string | null,
  earlierWeight: string | null,
): WeightDeltaTone {
  if (laterWeight === null || earlierWeight === null) {
    return 'neutral';
  }

  const laterValue = Number(laterWeight);
  const earlierValue = Number(earlierWeight);

  if (!Number.isFinite(laterValue) || !Number.isFinite(earlierValue)) {
    return 'neutral';
  }

  return getWeightDeltaTone(laterValue - earlierValue);
}
