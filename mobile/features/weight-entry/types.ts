import type { AppWeightPeriod } from '@/infra/app-data/appDataTypes';

export type WeightEntryPeriod = AppWeightPeriod;

export type WeightEntrySavePayload = {
  recordedAt: Date;
  weight: string;
};
