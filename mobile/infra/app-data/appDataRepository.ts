import type {
  AppDataChange,
  AppDateRange,
  AppDayRecords,
  AppReminderPeriod,
  AppSettings,
  AppTodaySnapshot,
  AppWeightRecord,
  CompleteOnboardingInput,
  SaveWeightRecordInput,
} from './appDataTypes';
import { createSqliteAppDataRepository } from './sqliteAppDataRepository';

/**
 * The only storage contract visible to application code.
 *
 * SQLite-specific handles, rows, statements, and errors must never escape this boundary.
 */
export type AppDataRepository = {
  completeOnboarding: (input: CompleteOnboardingInput) => Promise<void>;
  loadDateRangeRecords: (range: AppDateRange) => Promise<readonly AppDayRecords[]>;
  loadDayRecords: (recordingDateKey: string) => Promise<AppDayRecords>;
  loadSettings: () => Promise<AppSettings>;
  loadTodaySnapshot: (recordingDateKey: string) => Promise<AppTodaySnapshot>;
  saveReminderTime: (period: AppReminderPeriod, reminderTime: string) => Promise<string>;
  saveTargetWeight: (targetWeight: string) => Promise<string>;
  saveWeightUnit: (weightUnit: AppSettings['weightUnit']) => Promise<AppSettings['weightUnit']>;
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
  async completeOnboarding(input) {
    await persistence.completeOnboarding(input);
    publish({ type: 'settings' });
  },

  loadDateRangeRecords: (range) => persistence.loadDateRangeRecords(range),
  loadDayRecords: (recordingDateKey) => persistence.loadDayRecords(recordingDateKey),
  loadSettings: () => persistence.loadSettings(),
  loadTodaySnapshot: (recordingDateKey) => persistence.loadTodaySnapshot(recordingDateKey),

  async saveReminderTime(period, reminderTime) {
    const savedReminderTime = await persistence.saveReminderTime(period, reminderTime);
    publish({ type: 'settings' });
    return savedReminderTime;
  },

  async saveTargetWeight(targetWeight) {
    const savedTargetWeight = await persistence.saveTargetWeight(targetWeight);
    publish({ type: 'settings' });
    return savedTargetWeight;
  },

  async saveWeightUnit(weightUnit) {
    const savedWeightUnit = await persistence.saveWeightUnit(weightUnit);
    publish({ type: 'settings' });
    return savedWeightUnit;
  },

  async saveWeightRecord(input) {
    const savedRecord = await persistence.saveWeightRecord(input);
    publish({ dateKey: input.dateKey, type: 'weight-record' });
    return savedRecord;
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
