import type { AppWeightRecord } from '@/infra/app-data/appDataTypes';

/** Adult BMI, derived from canonical kilograms and the height saved with this entry. */
export function calculateEstimatedBmi(
  record: Pick<AppWeightRecord, 'heightCmSnapshot' | 'weight'> | null,
): string | null {
  if (!record || record.heightCmSnapshot === null) {
    return null;
  }

  const weightKg = Number(record.weight);
  const heightMetres = Number(record.heightCmSnapshot) / 100;

  if (
    !Number.isFinite(weightKg) ||
    weightKg <= 0 ||
    !Number.isFinite(heightMetres) ||
    heightMetres <= 0
  ) {
    return null;
  }

  const bmi = weightKg / heightMetres ** 2;
  return Number.isFinite(bmi) && bmi > 0 ? bmi.toFixed(1) : null;
}
