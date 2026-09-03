import type {
  AppBackupSnapshot,
  AppDataChange,
  AppDateRange,
  AppDayRecords,
  AppGoalProgressSnapshot,
  AppReminderPeriod,
  AppSettings,
  AppTodaySnapshot,
  AppWeightRecord,
  CompleteOnboardingInput,
  SavedReminderPreference,
  SaveReminderPreferenceInput,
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
  deleteDayRecords: (recordingDateKey: string) => Promise<void>;
  loadBackupSnapshot: () => Promise<AppBackupSnapshot>;
  loadDateRangeRecords: (range: AppDateRange) => Promise<readonly AppDayRecords[]>;
  loadDayRecords: (recordingDateKey: string) => Promise<AppDayRecords>;
  loadGoalProgressSnapshot: () => Promise<AppGoalProgressSnapshot>;
  loadLatestWeightRecord: () => Promise<AppWeightRecord | null>;
  loadSettings: () => Promise<AppSettings>;
  loadTodaySnapshot: (recordingDateKey: string) => Promise<AppTodaySnapshot>;
  restoreBackupSnapshot: (snapshot: AppBackupSnapshot) => Promise<void>;
  saveHeightCm: (heightCm: string | null) => Promise<string | null>;
  saveLanguagePreference: (
    preference: AppSettings['languagePreference'],
  ) => Promise<AppSettings['languagePreference']>;
  saveReminderPreference: (
    period: AppReminderPeriod,
    input: SaveReminderPreferenceInput,
  ) => Promise<SavedReminderPreference>;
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

  async deleteDayRecords(recordingDateKey) {
    await persistence.deleteDayRecords(recordingDateKey);
    publish({ dateKey: recordingDateKey, type: 'weight-record' });
  },

  loadBackupSnapshot: () => persistence.loadBackupSnapshot(),
  loadDateRangeRecords: (range) => persistence.loadDateRangeRecords(range),
  loadDayRecords: (recordingDateKey) => persistence.loadDayRecords(recordingDateKey),
  loadGoalProgressSnapshot: () => persistence.loadGoalProgressSnapshot(),
  loadLatestWeightRecord: () => persistence.loadLatestWeightRecord(),
  loadSettings: () => persistence.loadSettings(),
  loadTodaySnapshot: (recordingDateKey) => persistence.loadTodaySnapshot(recordingDateKey),

  async restoreBackupSnapshot(snapshot) {
    await persistence.restoreBackupSnapshot(snapshot);
    publish({ type: 'all' });
  },

  async saveReminderPreference(period, input) {
    const savedReminderPreference = await persistence.saveReminderPreference(period, input);
    publish({ type: 'settings' });
    return savedReminderPreference;
  },

  async saveHeightCm(heightCm) {
    const savedHeight = await persistence.saveHeightCm(heightCm);
    publish({ type: 'settings' });
    return savedHeight;
  },

  async saveLanguagePreference(preference) {
    const savedPreference = await persistence.saveLanguagePreference(preference);
    publish({ type: 'settings' });
    return savedPreference;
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
