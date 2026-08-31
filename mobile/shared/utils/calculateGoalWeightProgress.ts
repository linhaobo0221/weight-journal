type GoalWeightProgressInput = {
  currentWeight: string | null;
  startWeight: string | null;
  targetWeight: string | null;
};

export type GoalWeightProgress = {
  isReached: boolean;
  progressPercent: number | null;
  remainingKilograms: number | null;
};

function parsePositiveWeight(weight: string | null): number | null {
  if (weight === null) {
    return null;
  }

  const value = Number(weight);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function clampProgress(progress: number): number {
  return Math.min(1, Math.max(0, progress));
}

/** Derives goal progress from the first saved weight, latest weight and current target. */
export function calculateGoalWeightProgress({
  currentWeight,
  startWeight,
  targetWeight,
}: GoalWeightProgressInput): GoalWeightProgress {
  const current = parsePositiveWeight(currentWeight);
  const start = parsePositiveWeight(startWeight);
  const target = parsePositiveWeight(targetWeight);

  if (current === null || start === null || target === null) {
    return {
      isReached: false,
      progressPercent: null,
      remainingKilograms: null,
    };
  }

  if (target === start) {
    const isReached = current === target;

    return {
      isReached,
      progressPercent: isReached ? 100 : 0,
      remainingKilograms: isReached ? 0 : Math.abs(current - target),
    };
  }

  const direction = Math.sign(target - start);
  const isReached = direction * (current - target) >= 0;
  const progress = clampProgress((current - start) / (target - start));

  return {
    isReached,
    progressPercent: Math.round(progress * 100),
    remainingKilograms: isReached ? 0 : Math.abs(target - current),
  };
}
