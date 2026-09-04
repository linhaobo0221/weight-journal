/** Cross-feature domain values exposed by the project-level app-data infrastructure. */
export type AppWeightPeriod = 'evening' | 'morning';

/** Reminder periods are persisted independently from weight-record facts. */
export type AppReminderPeriod = 'evening' | 'morning';

/** Persisted display/input preference. All stored weight facts remain kilograms. */
export type AppWeightUnit = 'jin' | 'kg' | 'lb';

/** App language preference; its resolved locale also controls available weight units. */
export type AppLanguagePreference = 'system' | 'zh-CN' | 'ja' | 'en';

export type AppWeightRecord = {
  /** Centimetres at this record's last explicit save; independent of current settings. */
  heightCmSnapshot: string | null;
  recordedAt: Date;
  /** Canonical kilograms, up to four decimals; display rounding never changes this fact. */
  weight: string;
};

export type AppDayRecords = {
  dateKey: string;
  eveningRecord: AppWeightRecord | null;
  morningRecord: AppWeightRecord | null;
};

export type AppSettings = {
  heightCm: string | null;
  languagePreference: AppLanguagePreference;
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

/** Logical app facts used by the encrypted image backup flow. */
export type AppBackupRecord = {
  /** Immutable first-save time used only to keep the goal-progress start record stable. */
  createdAt: Date;
  dateKey: string;
  heightCmSnapshot: string | null;
  period: AppWeightPeriod;
  /** Last explicit save time shown in the UI. */
  recordedAt: Date;
  weight: string;
};

/** A complete, SQLite-independent snapshot that can be validated before restore. */
export type AppBackupSnapshot = {
  settings: AppSettings;
  weightRecords: readonly AppBackupRecord[];
};

export type AppDateRange = {
  endDateKey: string;
  startDateKey: string;
};

export type AppDataChange =
  | {
      type: 'all';
    }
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
  record: Omit<AppWeightRecord, 'heightCmSnapshot'>;
};
