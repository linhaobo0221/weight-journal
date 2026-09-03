import type { SQLiteDatabase } from 'expo-sqlite';

import type { AppSettings, AppWeightUnit } from '../appDataTypes';
import { normalizeHeightCm, normalizeLanguagePreference } from '../profileSettings';
import { DEFAULT_REMINDER_TIMES, normalizeReminderTime } from '../reminderTime';
import { normalizeStoredKilograms as normalizeWeight, normalizeWeightUnit } from '../weightValues';

const DEFAULT_WEIGHT_UNIT: AppWeightUnit = 'kg';
export const SETTING_KEYS = {
  heightCm: 'height_cm',
  languagePreference: 'language_preference',
  eveningReminderEnabled: 'evening_reminder_enabled',
  eveningReminderTime: 'evening_reminder_time',
  morningReminderEnabled: 'morning_reminder_enabled',
  morningReminderTime: 'morning_reminder_time',
  onboardingCompleted: 'onboarding_completed',
  targetWeight: 'target_weight',
  weightUnit: 'weight_unit',
} as const;

const UPSERT_SETTING_SQL = `
  INSERT INTO app_settings (key, value)
  VALUES (?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value
`;

type SettingRow = { key: string; value: string };

function readBooleanSetting(
  settings: ReadonlyMap<string, string>,
  key: string,
  defaultValue: boolean,
): boolean {
  const value = settings.get(key);

  if (value === undefined) {
    return defaultValue;
  }

  if (value === '1') {
    return true;
  }

  if (value === '0') {
    return false;
  }

  throw new Error('Stored app setting has an invalid boolean value');
}

function createSettings(rows: readonly SettingRow[]): AppSettings {
  const settings = new Map(rows.map((row) => [row.key, row.value]));
  const storedTargetWeight = settings.get(SETTING_KEYS.targetWeight);
  const storedEveningReminderTime = settings.get(SETTING_KEYS.eveningReminderTime);
  const storedMorningReminderTime = settings.get(SETTING_KEYS.morningReminderTime);

  return {
    heightCm: normalizeHeightCm(settings.get(SETTING_KEYS.heightCm) ?? null),
    languagePreference: normalizeLanguagePreference(
      settings.get(SETTING_KEYS.languagePreference) ?? 'system',
    ),
    eveningReminderEnabled: readBooleanSetting(settings, SETTING_KEYS.eveningReminderEnabled, true),
    eveningReminderTime: storedEveningReminderTime
      ? normalizeReminderTime(storedEveningReminderTime)
      : DEFAULT_REMINDER_TIMES.evening,
    morningReminderEnabled: readBooleanSetting(settings, SETTING_KEYS.morningReminderEnabled, true),
    morningReminderTime: storedMorningReminderTime
      ? normalizeReminderTime(storedMorningReminderTime)
      : DEFAULT_REMINDER_TIMES.morning,
    onboardingCompleted: readBooleanSetting(settings, SETTING_KEYS.onboardingCompleted, false),
    targetWeight: storedTargetWeight ? normalizeWeight(storedTargetWeight) : null,
    weightUnit: settings.has(SETTING_KEYS.weightUnit)
      ? normalizeWeightUnit(settings.get(SETTING_KEYS.weightUnit) ?? '')
      : DEFAULT_WEIGHT_UNIT,
  };
}

export async function readSettings(database: SQLiteDatabase): Promise<AppSettings> {
  const rows = await database.getAllAsync<SettingRow>(
    'SELECT key, value FROM app_settings WHERE key IN (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      SETTING_KEYS.heightCm,
      SETTING_KEYS.languagePreference,
      SETTING_KEYS.eveningReminderEnabled,
      SETTING_KEYS.eveningReminderTime,
      SETTING_KEYS.morningReminderEnabled,
      SETTING_KEYS.morningReminderTime,
      SETTING_KEYS.onboardingCompleted,
      SETTING_KEYS.targetWeight,
      SETTING_KEYS.weightUnit,
    ],
  );

  return createSettings(rows);
}

export async function writeSetting(
  database: SQLiteDatabase,
  key: string,
  value: string,
): Promise<void> {
  await database.runAsync(UPSERT_SETTING_SQL, [key, value]);
}

export async function deleteSetting(database: SQLiteDatabase, key: string): Promise<void> {
  await database.runAsync('DELETE FROM app_settings WHERE key = ?', [key]);
}

export async function replaceSettings(
  database: SQLiteDatabase,
  settings: AppSettings,
): Promise<void> {
  await database.execAsync('DELETE FROM app_settings');
  const values = [
    [SETTING_KEYS.eveningReminderEnabled, settings.eveningReminderEnabled ? '1' : '0'],
    [SETTING_KEYS.eveningReminderTime, settings.eveningReminderTime],
    [SETTING_KEYS.morningReminderEnabled, settings.morningReminderEnabled ? '1' : '0'],
    [SETTING_KEYS.morningReminderTime, settings.morningReminderTime],
    [SETTING_KEYS.onboardingCompleted, settings.onboardingCompleted ? '1' : '0'],
    [SETTING_KEYS.weightUnit, settings.weightUnit],
    [SETTING_KEYS.languagePreference, settings.languagePreference],
    [SETTING_KEYS.heightCm, settings.heightCm],
    [SETTING_KEYS.targetWeight, settings.targetWeight],
  ] as const;
  for (const [key, value] of values) {
    if (value !== null) await writeSetting(database, key, value);
  }
}
