/** Cross-feature domain values exposed by the project-level app-data infrastructure. */
export type AppWeightPeriod = 'evening' | 'morning';

/** Reminder periods are persisted independently from weight-record facts. */
export type AppReminderPeriod = 'evening' | 'morning';

/** Persisted display/input preference. All stored weight facts remain kilograms. */
export type AppWeightUnit = 'jin' | 'kg' | 'lb';

export type AppWeightRecord = {
  recordedAt: Date;
  weight: string;
};

export type AppDayRecords = {
  dateKey: string;
  eveningRecord: AppWeightRecord | null;
  morningRecord: AppWeightRecord | null;
};

export type AppSettings = {
  eveningReminderEnabled: boolean;
  eveningReminderTime: string;
  morningReminderEnabled: boolean;
  morningReminderTime: string;
  onboardingCompleted: boolean;
  targetWeight: string | null;
  weightUnit: AppWeightUnit;
};

export type AppTodaySnapshot = {
  dayRecords: AppDayRecords;
  firstWeightRecord: AppWeightRecord | null;
  latestWeightRecord: AppWeightRecord | null;
  previousEveningRecord: AppWeightRecord | null;
  settings: AppSettings;
};

export type AppGoalProgressSnapshot = {
  firstWeightRecord: AppWeightRecord | null;
  latestWeightRecord: AppWeightRecord | null;
  settings: AppSettings;
};

export type AppDateRange = {
  endDateKey: string;
  startDateKey: string;
};

export type AppDataChange =
  | {
      type: 'settings';
    }
  | {
      dateKey: string;
      type: 'weight-record';
    };

export type CompleteOnboardingInput = {
  eveningReminderEnabled: boolean;
  morningReminderEnabled: boolean;
};

export type SaveReminderPreferenceInput = {
  enabled: boolean;
  reminderTime: string;
};

export type SavedReminderPreference = SaveReminderPreferenceInput;

export type SaveWeightRecordInput = {
  dateKey: string;
  period: AppWeightPeriod;
  record: AppWeightRecord;
};
