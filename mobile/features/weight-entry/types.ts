export type WeightEntryPeriod = 'morning' | 'evening';

export type WeightEntrySavePayload = {
  recordedAt: Date;
  weight: string;
};
