import type { WeightRecord } from '@/features/records';
import type { BackupSnapshot } from './backupData';

export const restoreSteps = ['validate', 'records', 'settings'] as const;

export const restoreImageLimitBytes = 24_000_000;

export const restoreRecordLimit = 40_000;

export type RestoreFailure = 'image' | 'password' | 'read' | 'write' | 'refresh';

export class RestoreError extends Error {
  constructor(readonly kind: RestoreFailure) {
    super(`RESTORE_${kind.toUpperCase()}_FAILED`);
  }
}

export type RestoreSummary = Readonly<{
  recordsCount: number;
  morningCount: number;
  eveningCount: number;
  firstDate: string | null;
  lastDate: string | null;
  heightCm: number | null;
  goalWeightGrams: number | null;
  weightUnit: BackupSnapshot['settings']['weightUnit'];
}>;

export type PreparedRestore = Readonly<{
  settings: BackupSnapshot['settings'];
  records: readonly Readonly<WeightRecord>[];
}>;

export type RestorePhase =
  | 'idle'
  | 'selecting'
  | 'selected'
  | 'invalid'
  | 'verifying'
  | 'verified'
  | 'queued'
  | 'restoring'
  | 'committing'
  | 'committed'
  | 'complete'
  | 'failed';

export type RestoreState = Readonly<{
  phase: RestorePhase;
  imageUri: string | null;
  summary: RestoreSummary | null;
  completedSteps: number;
  failure: RestoreFailure | null;
}>;

export const initialRestoreState: RestoreState = {
  phase: 'idle',
  imageUri: null,
  summary: null,
  completedSteps: 0,
  failure: null,
};

export function isRestoreCommitLocked(phase: RestorePhase): boolean {
  return phase === 'committing' || phase === 'committed';
}

export function getRestoreSummary(snapshot: BackupSnapshot): RestoreSummary {
  let morningCount = 0;
  let firstDate: string | null = null;
  let lastDate: string | null = null;

  for (const record of snapshot.records) {
    morningCount += Number(record.period === 'morning');

    if (firstDate === null || record.date < firstDate) {
      firstDate = record.date;
    }

    if (lastDate === null || record.date > lastDate) {
      lastDate = record.date;
    }
  }

  return {
    recordsCount: snapshot.records.length,
    morningCount,
    eveningCount: snapshot.records.length - morningCount,
    firstDate,
    lastDate,
    heightCm: snapshot.settings.heightCm,
    goalWeightGrams: snapshot.settings.goalWeightGrams,
    weightUnit: snapshot.settings.weightUnit,
  };
}
