/** Known DDL for the rebuilt database; v1 settings are preserved during v2 migration. */
export const settingsSchema = `
CREATE TABLE app_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  language_preference TEXT NOT NULL CHECK (language_preference IN ('system','zh-CN','ja','en')),
  weight_unit TEXT NOT NULL CHECK (weight_unit IN ('kg','jin','lb')),
  height_cm INTEGER CHECK (height_cm IS NULL OR (typeof(height_cm) = 'integer' AND height_cm > 0)),
  goal_weight_grams INTEGER CHECK (goal_weight_grams IS NULL OR (typeof(goal_weight_grams) = 'integer' AND goal_weight_grams > 0 AND goal_weight_grams <= 9007199254740991)),
  morning_reminder_enabled INTEGER NOT NULL CHECK (morning_reminder_enabled IN (0,1)),
  morning_reminder_minute INTEGER NOT NULL CHECK (typeof(morning_reminder_minute) = 'integer' AND morning_reminder_minute BETWEEN 0 AND 1439),
  evening_reminder_enabled INTEGER NOT NULL CHECK (evening_reminder_enabled IN (0,1)),
  evening_reminder_minute INTEGER NOT NULL CHECK (typeof(evening_reminder_minute) = 'integer' AND evening_reminder_minute BETWEEN 0 AND 1439),
  notification_authorization TEXT NOT NULL CHECK (notification_authorization IN ('unknown','not_determined','denied','authorized','provisional','ephemeral')),
  notification_allowed INTEGER CHECK (notification_allowed IN (0,1)),
  notification_can_ask_again INTEGER CHECK (notification_can_ask_again IN (0,1)),
  notification_last_choice TEXT NOT NULL CHECK (notification_last_choice IN ('requested','skipped')),
  notification_checked_at INTEGER CHECK (notification_checked_at IS NULL OR notification_checked_at > 0),
  notification_sync_state TEXT NOT NULL DEFAULT 'pending' CHECK (notification_sync_state IN ('pending','synced','error')),
  notification_synced_at INTEGER CHECK (notification_synced_at IS NULL OR notification_synced_at > 0),
  onboarding_completed_at INTEGER NOT NULL CHECK (onboarding_completed_at > 0),
  updated_at INTEGER NOT NULL CHECK (updated_at > 0)
);`;

export const weightRecordsSchema = `
CREATE TABLE weight_records (
  record_date TEXT NOT NULL CHECK (length(record_date) = 10 AND record_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(record_date, '+0 days') IS record_date),
  period TEXT NOT NULL CHECK (period IN ('morning','evening')),
  weight_grams INTEGER NOT NULL CHECK (typeof(weight_grams) = 'integer' AND weight_grams BETWEEN 20000 AND 300000),
  recorded_at INTEGER NOT NULL CHECK (typeof(recorded_at) = 'integer' AND recorded_at BETWEEN 1 AND 9007199254740991),
  utc_offset_minutes INTEGER NOT NULL CHECK (typeof(utc_offset_minutes) = 'integer' AND utc_offset_minutes BETWEEN -840 AND 840),
  updated_at INTEGER NOT NULL CHECK (typeof(updated_at) = 'integer' AND updated_at BETWEEN 1 AND 9007199254740991),
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9007199254740991),
  mutation_id TEXT NOT NULL CHECK (length(mutation_id) = 36),
  PRIMARY KEY (record_date, period)
);`;

export const recordIndexes = {
  weight_records_period_date: {
    sql: 'CREATE INDEX weight_records_period_date ON weight_records (period, record_date)',
    columns: ['period', 'record_date'],
  },

  weight_records_recorded_at: {
    sql: 'CREATE INDEX weight_records_recorded_at ON weight_records (recorded_at)',
    columns: ['recorded_at'],
  },
} as const;
