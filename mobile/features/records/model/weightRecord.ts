import { isLocalDateKey } from '@/shared/utils/localDate';

export const recordPeriods = ['morning', 'evening'] as const;

export type RecordPeriod = (typeof recordPeriods)[number];

export const recordWeightLimits = { min: 20000, max: 300000 } as const;

export type WeightRecord = {
  date: string;
  period: RecordPeriod;
  grams: number;
  recordedAt: number;
  utcOffsetMinutes: number;
  updatedAt: number;
  revision: number;
  mutationId: string;
};

export type SaveWeightCommand = Omit<WeightRecord, 'revision'> & {
  expectedRevision: number | null;
  expectedMutationId: string | null;
};

export type RecordVersion = Pick<WeightRecord, 'period' | 'revision' | 'mutationId'>;

export type DeleteWeightDayCommand = { date: string; expected: readonly RecordVersion[] };

export type DayRecords = {
  date: string;
  morning: WeightRecord | null;
  evening: WeightRecord | null;
  lastNight: WeightRecord | null;
  first: WeightRecord | null;
  latest: WeightRecord | null;
};

function isPositiveInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}

export function isRecordPeriod(value: unknown): value is RecordPeriod {
  return value === 'morning' || value === 'evening';
}

export function isRecordMutationId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}

export function isWeightRecordValid(record: WeightRecord): boolean {
  return (
    isLocalDateKey(record.date) &&
    isRecordPeriod(record.period) &&
    Number.isSafeInteger(record.grams) &&
    record.grams >= recordWeightLimits.min &&
    record.grams <= recordWeightLimits.max &&
    isPositiveInteger(record.recordedAt) &&
    Number.isFinite(new Date(record.recordedAt + record.utcOffsetMinutes * 60_000).getTime()) &&
    isPositiveInteger(record.updatedAt) &&
    isPositiveInteger(record.revision) &&
    Number.isInteger(record.utcOffsetMinutes) &&
    Math.abs(record.utcOffsetMinutes) <= 840 &&
    isRecordMutationId(record.mutationId)
  );
}
