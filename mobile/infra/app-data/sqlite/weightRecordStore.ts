import type { SQLiteDatabase } from 'expo-sqlite';

import type {
  AppBackupRecord,
  AppDateRange,
  AppDayRecords,
  AppWeightRecord,
  SaveWeightRecordInput,
} from '../appDataTypes';
import { assertRecordingDateKey } from '../appDataValidation';
import { normalizeHeightCm } from '../profileSettings';
import { isWeightPeriod, normalizeStoredKilograms as normalizeWeight } from '../weightValues';

const UPSERT_WEIGHT_RECORD_SQL = `
  INSERT INTO weight_records (
    recording_date,
    period,
    weight,
    recorded_at,
    created_at,
    height_cm_snapshot
  )
  VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT(recording_date, period) DO UPDATE SET
    weight = excluded.weight,
    recorded_at = excluded.recorded_at,
    height_cm_snapshot = excluded.height_cm_snapshot
`;

const DELETE_DAY_RECORDS_SQL = `
  DELETE FROM weight_records
  WHERE recording_date = ?
`;

const DELETE_ALL_WEIGHT_RECORDS_SQL = 'DELETE FROM weight_records';
type WeightRecordRow = {
  created_at?: string;
  height_cm_snapshot: string | null;
  period: string;
  recorded_at: string;
  recording_date: string;
  weight: string;
};

function parseWeightRecordRow(row: WeightRecordRow): AppWeightRecord {
  const recordedAt = new Date(row.recorded_at);

  if (Number.isNaN(recordedAt.getTime())) {
    throw new Error('Stored weight record has an invalid time');
  }

  return {
    heightCmSnapshot: normalizeHeightCm(row.height_cm_snapshot),
    recordedAt,
    weight: normalizeWeight(row.weight),
  };
}

function parseCreatedAt(row: WeightRecordRow): Date {
  const createdAt = new Date(row.created_at ?? '');

  if (Number.isNaN(createdAt.getTime())) {
    throw new Error('Stored weight record has an invalid creation time');
  }

  return createdAt;
}

export async function readDayRecords(
  database: SQLiteDatabase,
  recordingDateKey: string,
): Promise<AppDayRecords> {
  const rows = await database.getAllAsync<WeightRecordRow>(
    `
      SELECT recording_date, period, weight, recorded_at, height_cm_snapshot
      FROM weight_records
      WHERE recording_date = ?
    `,
    [recordingDateKey],
  );
  const dayRecords: AppDayRecords = {
    dateKey: recordingDateKey,
    eveningRecord: null,
    morningRecord: null,
  };

  for (const row of rows) {
    if (!isWeightPeriod(row.period)) {
      throw new Error('Stored weight record has an invalid period');
    }

    const record = parseWeightRecordRow(row);

    if (row.period === 'morning') {
      dayRecords.morningRecord = record;
    } else {
      dayRecords.eveningRecord = record;
    }
  }

  return dayRecords;
}

export async function readDateRangeRecords(
  database: SQLiteDatabase,
  range: AppDateRange,
): Promise<readonly AppDayRecords[]> {
  const rows = await database.getAllAsync<WeightRecordRow>(
    `
      SELECT recording_date, period, weight, recorded_at, height_cm_snapshot
      FROM weight_records
      WHERE recording_date >= ? AND recording_date <= ?
      ORDER BY recording_date DESC, period ASC
    `,
    [range.startDateKey, range.endDateKey],
  );
  const recordsByDate = new Map<string, AppDayRecords>();

  for (const row of rows) {
    assertRecordingDateKey(row.recording_date);

    if (!isWeightPeriod(row.period)) {
      throw new Error('Stored weight record has an invalid period');
    }

    const dayRecords = recordsByDate.get(row.recording_date) ?? {
      dateKey: row.recording_date,
      eveningRecord: null,
      morningRecord: null,
    };
    const record = parseWeightRecordRow(row);

    if (row.period === 'morning') {
      dayRecords.morningRecord = record;
    } else {
      dayRecords.eveningRecord = record;
    }

    recordsByDate.set(row.recording_date, dayRecords);
  }

  return [...recordsByDate.values()];
}

export async function readAllWeightRecords(
  database: SQLiteDatabase,
): Promise<readonly AppBackupRecord[]> {
  const rows = await database.getAllAsync<WeightRecordRow>(`
    SELECT recording_date, period, weight, recorded_at, created_at, height_cm_snapshot
    FROM weight_records
    ORDER BY recording_date ASC, period ASC
  `);

  return rows.map((row) => {
    assertRecordingDateKey(row.recording_date);

    if (!isWeightPeriod(row.period)) {
      throw new Error('Stored weight record has an invalid period');
    }

    const record = parseWeightRecordRow(row);

    return {
      createdAt: parseCreatedAt(row),
      dateKey: row.recording_date,
      heightCmSnapshot: record.heightCmSnapshot,
      period: row.period,
      recordedAt: record.recordedAt,
      weight: record.weight,
    };
  });
}

export async function readLatestWeightRecord(
  database: SQLiteDatabase,
): Promise<AppWeightRecord | null> {
  const row = await database.getFirstAsync<WeightRecordRow>(`
    SELECT recording_date, period, weight, recorded_at, height_cm_snapshot
    FROM weight_records
    ORDER BY
      recording_date DESC,
      CASE period WHEN 'evening' THEN 1 ELSE 0 END DESC
    LIMIT 1
  `);

  if (!row) {
    return null;
  }

  assertRecordingDateKey(row.recording_date);

  if (!isWeightPeriod(row.period)) {
    throw new Error('Stored weight record has an invalid period');
  }

  return parseWeightRecordRow(row);
}

export async function readFirstWeightRecord(
  database: SQLiteDatabase,
): Promise<AppWeightRecord | null> {
  const row = await database.getFirstAsync<WeightRecordRow>(`
    SELECT recording_date, period, weight, recorded_at, height_cm_snapshot
    FROM weight_records
    ORDER BY
      created_at ASC,
      recording_date ASC,
      CASE period WHEN 'morning' THEN 0 ELSE 1 END ASC
    LIMIT 1
  `);

  if (!row) {
    return null;
  }

  assertRecordingDateKey(row.recording_date);

  if (!isWeightPeriod(row.period)) {
    throw new Error('Stored weight record has an invalid period');
  }

  return parseWeightRecordRow(row);
}

export async function deleteRecordsForDay(
  database: SQLiteDatabase,
  dateKey: string,
): Promise<void> {
  await database.runAsync(DELETE_DAY_RECORDS_SQL, [dateKey]);
}

export async function deleteAllRecords(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(DELETE_ALL_WEIGHT_RECORDS_SQL);
}

export async function writeWeightRecord(
  database: SQLiteDatabase,
  input: SaveWeightRecordInput,
  record: AppWeightRecord,
): Promise<void> {
  await database.runAsync(UPSERT_WEIGHT_RECORD_SQL, [
    input.dateKey,
    input.period,
    record.weight,
    record.recordedAt.toISOString(),
    record.recordedAt.toISOString(),
    record.heightCmSnapshot,
  ]);
}

export async function insertBackupRecords(
  database: SQLiteDatabase,
  records: readonly AppBackupRecord[],
): Promise<void> {
  const statement = await database.prepareAsync(UPSERT_WEIGHT_RECORD_SQL);
  try {
    for (const record of records) {
      await statement.executeAsync([
        record.dateKey,
        record.period,
        record.weight,
        record.recordedAt.toISOString(),
        record.createdAt.toISOString(),
        record.heightCmSnapshot,
      ]);
    }
  } finally {
    await statement.finalizeAsync();
  }
}
