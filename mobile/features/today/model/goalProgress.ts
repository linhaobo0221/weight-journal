/** Approved start-to-goal progress, recomputed from actual first/latest records in canonical grams. */
export function goalProgress(
  first: number | null,
  latest: number | null,
  goal: number | null,
): number | null {
  if (first === null || latest === null || goal === null) return null;

  if (first === goal) return latest === goal ? 100 : 0;

  return Math.min(100, Math.max(0, Math.round(((latest - first) / (goal - first)) * 100)));
}
