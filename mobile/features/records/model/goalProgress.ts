type GoalProgressInput = {
  readonly firstGrams: number | null;
  readonly latestGrams: number | null;
  readonly goalGrams: number | null;
};

/** 按实际首次值、最新值与目标克值重算进度；缺失任一项时不生成百分比。 */
export function goalProgress({
  firstGrams,
  latestGrams,
  goalGrams,
}: GoalProgressInput): number | null {
  if (firstGrams === null || latestGrams === null || goalGrams === null) {
    return null;
  }

  if (firstGrams === goalGrams) {
    return latestGrams === goalGrams ? 100 : 0;
  }

  return Math.min(
    100,
    Math.max(0, Math.round(((latestGrams - firstGrams) / (goalGrams - firstGrams)) * 100)),
  );
}
