import type {
  AppBackupSnapshot,
  AppDayRecords,
  AppSettings,
  AppWeightRecord,
} from '@/infra/app-data/appDataTypes';

/** Synthetic data only. Never copy a device's personal database into test fixtures. */
export function createTestSettings(overrides: Partial<AppSettings> = {}): AppSettings {
  return {
    eveningReminderEnabled: true,
    eveningReminderTime: '21:30',
    heightCm: null,
    languagePreference: 'system',
    morningReminderEnabled: true,
    morningReminderTime: '07:00',
    onboardingCompleted: false,
    targetWeight: null,
    weightUnit: 'kg',
    ...overrides,
  };
}

export function createTestWeight(
  weight = '61.8',
  overrides: Partial<AppWeightRecord> = {},
): AppWeightRecord {
  return {
    heightCmSnapshot: '170.0',
    recordedAt: new Date('2026-09-03T01:00:00.000Z'),
    weight,
    ...overrides,
  };
}

export function createTestDay(
  dateKey: string,
  morning: string | null,
  evening: string | null = null,
): AppDayRecords {
  return {
    dateKey,
    eveningRecord: evening === null ? null : createTestWeight(evening),
    morningRecord: morning === null ? null : createTestWeight(morning),
  };
}

export function createTestBackup(): AppBackupSnapshot {
  return {
    settings: createTestSettings({
      heightCm: '180.0',
      languagePreference: 'ja',
      morningReminderEnabled: false,
      onboardingCompleted: true,
      targetWeight: '58.0',
      weightUnit: 'lb',
    }),
    weightRecords: [
      {
        createdAt: new Date('2026-09-03T01:00:00.000Z'),
        ...createTestWeight('61.8', { heightCmSnapshot: null }),
        dateKey: '2026-09-03',
        period: 'morning',
      },
      {
        createdAt: new Date('2026-09-03T12:30:00.000Z'),
        ...createTestWeight('62.4', { recordedAt: new Date('2026-09-03T12:30:00.000Z') }),
        dateKey: '2026-09-03',
        period: 'evening',
      },
    ],
  };
}
