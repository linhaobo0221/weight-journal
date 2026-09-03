import type { AppDataPersistence } from './appDataRepository';
import type {
  AppBackupSnapshot,
  AppDateRange,
  AppLanguagePreference,
  AppReminderPeriod,
  AppWeightUnit,
  CompleteOnboardingInput,
  SaveReminderPreferenceInput,
  SaveWeightRecordInput,
} from './appDataTypes';
import { assertRecordingDateKey, copyBackupSnapshot, copyWeightRecord } from './appDataValidation';
import { normalizeHeightCm, normalizeLanguagePreference } from './profileSettings';
import { getPreviousRecordingDateKey } from './recordingDay';
import { normalizeReminderTime } from './reminderTime';
import {
  deleteSetting,
  readSettings,
  replaceSettings,
  SETTING_KEYS,
  writeSetting,
} from './sqlite/settingsStore';
import { SqliteSession } from './sqlite/sqliteSession';
import {
  deleteAllRecords,
  deleteRecordsForDay,
  insertBackupRecords,
  readAllWeightRecords,
  readDateRangeRecords,
  readDayRecords,
  readFirstWeightRecord,
  readLatestWeightRecord,
  writeWeightRecord,
} from './sqlite/weightRecordStore';
import {
  isWeightPeriod,
  normalizeStoredKilograms as normalizeWeight,
  normalizeWeightUnit,
} from './weightValues';

/** Domain operations over one private SQLite session; application code uses appDataRepository. */
export function createSqliteAppDataRepository(): AppDataPersistence {
  const session = new SqliteSession();

  return {
    completeOnboarding(input: CompleteOnboardingInput) {
      return session.run(async (database) => {
        await database.withTransactionAsync(async () => {
          await writeSetting(
            database,
            SETTING_KEYS.morningReminderEnabled,
            input.morningReminderEnabled ? '1' : '0',
          );
          await writeSetting(
            database,
            SETTING_KEYS.eveningReminderEnabled,
            input.eveningReminderEnabled ? '1' : '0',
          );
          await writeSetting(database, SETTING_KEYS.onboardingCompleted, '1');
        });
      });
    },

    deleteDayRecords(recordingDateKey: string) {
      assertRecordingDateKey(recordingDateKey);

      return session.run((database) => deleteRecordsForDay(database, recordingDateKey));
    },

    loadBackupSnapshot() {
      return session.run(async (database) => {
        return {
          settings: await readSettings(database),
          weightRecords: await readAllWeightRecords(database),
        };
      });
    },

    loadDateRangeRecords(range: AppDateRange) {
      assertRecordingDateKey(range.startDateKey);
      assertRecordingDateKey(range.endDateKey);

      if (range.startDateKey > range.endDateKey) {
        throw new Error('Invalid recording date range');
      }

      return session.run((database) => readDateRangeRecords(database, range));
    },

    loadDayRecords(recordingDateKey: string) {
      assertRecordingDateKey(recordingDateKey);
      return session.run((database) => readDayRecords(database, recordingDateKey));
    },

    loadGoalProgressSnapshot() {
      return session.run(async (database) => {
        return {
          firstWeightRecord: await readFirstWeightRecord(database),
          latestWeightRecord: await readLatestWeightRecord(database),
          settings: await readSettings(database),
        };
      });
    },

    loadLatestWeightRecord() {
      return session.run(readLatestWeightRecord);
    },

    loadSettings() {
      return session.run(readSettings);
    },

    loadTodaySnapshot(recordingDateKey: string) {
      assertRecordingDateKey(recordingDateKey);

      return session.run(async (database) => {
        const settings = await readSettings(database);
        const dayRecords = await readDayRecords(database, recordingDateKey);
        const previousDateKey = getPreviousRecordingDateKey(recordingDateKey);
        const previousDayRecords = previousDateKey
          ? await readDayRecords(database, previousDateKey)
          : null;
        const firstWeightRecord = await readFirstWeightRecord(database);
        const latestWeightRecord = await readLatestWeightRecord(database);

        return {
          dayRecords,
          firstWeightRecord,
          latestWeightRecord,
          previousEveningRecord: previousDayRecords?.eveningRecord ?? null,
          settings,
        };
      });
    },

    restoreBackupSnapshot(snapshot: AppBackupSnapshot) {
      const copiedSnapshot = copyBackupSnapshot(snapshot);

      return session.run(async (database) => {
        await database.withTransactionAsync(async () => {
          await deleteAllRecords(database);
          await replaceSettings(database, copiedSnapshot.settings);
          await insertBackupRecords(database, copiedSnapshot.weightRecords);
        });
      });
    },

    saveReminderPreference(period: AppReminderPeriod, input: SaveReminderPreferenceInput) {
      if (period !== 'morning' && period !== 'evening') {
        throw new Error('Invalid reminder period');
      }

      if (typeof input.enabled !== 'boolean') {
        throw new Error('Invalid reminder enabled state');
      }

      const normalizedReminderTime = normalizeReminderTime(input.reminderTime);
      const enabledSettingKey =
        period === 'morning'
          ? SETTING_KEYS.morningReminderEnabled
          : SETTING_KEYS.eveningReminderEnabled;
      const timeSettingKey =
        period === 'morning' ? SETTING_KEYS.morningReminderTime : SETTING_KEYS.eveningReminderTime;

      return session.run(async (database) => {
        await database.withTransactionAsync(async () => {
          await writeSetting(database, enabledSettingKey, input.enabled ? '1' : '0');
          await writeSetting(database, timeSettingKey, normalizedReminderTime);
        });

        return {
          enabled: input.enabled,
          reminderTime: normalizedReminderTime,
        };
      });
    },

    saveTargetWeight(targetWeight: string) {
      const normalizedWeight = normalizeWeight(targetWeight);

      return session.run(async (database) => {
        await writeSetting(database, SETTING_KEYS.targetWeight, normalizedWeight);
        return normalizedWeight;
      });
    },

    saveHeightCm(heightCm: string | null) {
      const normalizedHeight = normalizeHeightCm(heightCm);

      return session.run(async (database) => {
        if (normalizedHeight === null) {
          await deleteSetting(database, SETTING_KEYS.heightCm);
        } else {
          await writeSetting(database, SETTING_KEYS.heightCm, normalizedHeight);
        }

        return normalizedHeight;
      });
    },

    saveLanguagePreference(preference: AppLanguagePreference) {
      const normalizedPreference = normalizeLanguagePreference(preference);

      return session.run(async (database) => {
        await writeSetting(database, SETTING_KEYS.languagePreference, normalizedPreference);
        return normalizedPreference;
      });
    },

    saveWeightUnit(weightUnit: AppWeightUnit) {
      const normalizedWeightUnit = normalizeWeightUnit(weightUnit);

      return session.run(async (database) => {
        await writeSetting(database, SETTING_KEYS.weightUnit, normalizedWeightUnit);
        return normalizedWeightUnit;
      });
    },

    saveWeightRecord(input: SaveWeightRecordInput) {
      assertRecordingDateKey(input.dateKey);

      if (!isWeightPeriod(input.period)) {
        throw new Error('Invalid weight period');
      }

      const record = copyWeightRecord({ ...input.record, heightCmSnapshot: null });

      return session.run(async (database) => {
        await database.withTransactionAsync(async () => {
          const settings = await readSettings(database);
          record.heightCmSnapshot = settings.heightCm;
          await writeWeightRecord(database, input, record);
        });

        return copyWeightRecord(record);
      });
    },
  };
}
