export function formatWeightDifference(laterWeight: string, earlierWeight: string): string {
  const laterValue = Number(laterWeight);
  const earlierValue = Number(earlierWeight);

  if (!Number.isFinite(laterValue) || !Number.isFinite(earlierValue)) {
    return '0.0 kg';
  }

  const difference = laterValue - earlierValue;
  const sign = difference > 0 ? '+' : difference < 0 ? '−' : '';

  return `${sign}${Math.abs(difference).toFixed(1)} kg`;
}
