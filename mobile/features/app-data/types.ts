export type AppWeightPeriod = 'evening' | 'morning';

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
  morningReminderEnabled: boolean;
  onboardingCompleted: boolean;
  targetWeight: string;
};

export type AppBootstrapSnapshot = {
  dayRecords: AppDayRecords;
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

export type SaveWeightRecordInput = {
  dateKey: string;
  period: AppWeightPeriod;
  record: AppWeightRecord;
};
