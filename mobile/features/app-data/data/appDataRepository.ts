import type {
  AppBootstrapSnapshot,
  AppDataChange,
  AppDateRange,
  AppDayRecords,
  AppSettings,
  AppWeightRecord,
  CompleteOnboardingInput,
  SaveWeightRecordInput,
} from '../types';
import { createSqliteAppDataRepository } from './sqliteAppDataRepository';

/**
 * The only storage contract visible to application code.
 *
 * SQLite-specific handles, rows, statements, and errors must never escape this boundary.
 */
export type AppDataRepository = {
  bootstrap: (recordingDateKey: string) => Promise<AppBootstrapSnapshot>;
  completeOnboarding: (input: CompleteOnboardingInput) => Promise<void>;
  loadDateRangeRecords: (range: AppDateRange) => Promise<readonly AppDayRecords[]>;
  loadDayRecords: (recordingDateKey: string) => Promise<AppDayRecords>;
  loadSettings: () => Promise<AppSettings>;
  saveTargetWeight: (targetWeight: string) => Promise<string>;
  saveWeightRecord: (input: SaveWeightRecordInput) => Promise<AppWeightRecord>;
  subscribe: (listener: (change: AppDataChange) => void) => () => void;
};

export type AppDataPersistence = Omit<AppDataRepository, 'subscribe'>;

const persistence: AppDataPersistence = createSqliteAppDataRepository();
const listeners = new Set<(change: AppDataChange) => void>();

function publish(change: AppDataChange): void {
  for (const listener of listeners) {
    listener(change);
  }
}

export const appDataRepository: AppDataRepository = {
  bootstrap: (recordingDateKey) => persistence.bootstrap(recordingDateKey),

  async completeOnboarding(input) {
    await persistence.completeOnboarding(input);
    publish({ type: 'settings' });
  },

  loadDateRangeRecords: (range) => persistence.loadDateRangeRecords(range),
  loadDayRecords: (recordingDateKey) => persistence.loadDayRecords(recordingDateKey),
  loadSettings: () => persistence.loadSettings(),

  async saveTargetWeight(targetWeight) {
    const savedTargetWeight = await persistence.saveTargetWeight(targetWeight);
    publish({ type: 'settings' });
    return savedTargetWeight;
  },

  async saveWeightRecord(input) {
    const savedRecord = await persistence.saveWeightRecord(input);
    publish({ dateKey: input.dateKey, type: 'weight-record' });
    return savedRecord;
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
