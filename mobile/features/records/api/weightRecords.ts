import type { SQLiteDatabase } from 'expo-sqlite';
import { getAppDatabase } from '@/features/settings';
import {
  isLocalDateKey,
  localDateKey,
  localMonthRange,
  previousLocalDate,
} from '@/shared/utils/localDate';
import {
  type DayRecords,
  isRecordMutationId,
  isRecordPeriod,
  isWeightRecordValid,
  type RecordPeriod,
  type SaveWeightCommand,
  type WeightRecord,
} from '../model/weightRecord';

/** 当前所选日与之前最近一条同一时段记录；缺失时分别为 null。 */
export type EntryRecords = { current: WeightRecord | null; previous: WeightRecord | null };

type RecordRow = {
  record_date: string;
  period: RecordPeriod;
  weight_grams: number;
  recorded_at: number;
  utc_offset_minutes: number;
  updated_at: number;
  revision: number;
  mutation_id: string;
};

export type SaveWeightResult = { kind: 'saved'; record: WeightRecord } | { kind: 'conflict' };

function decodeRecord(row: RecordRow): WeightRecord {
  const record: WeightRecord = {
    date: row.record_date,
    period: row.period,
    grams: row.weight_grams,
    recordedAt: row.recorded_at,
    utcOffsetMinutes: row.utc_offset_minutes,
    updatedAt: row.updated_at,
    revision: row.revision,
    mutationId: row.mutation_id,
  };

  if (!isWeightRecordValid(record)) {
    throw new Error('INVALID_SAVED_WEIGHT');
  }

  return record;
}

/** 只供备份适配器在自己的只读事务中使用，不接入任何预览开关。 */
export async function readAllWeightRecordsFromDatabase(
  database: SQLiteDatabase,
): Promise<readonly WeightRecord[]> {
  const rows = await database.getAllAsync<RecordRow>(
    `SELECT * FROM weight_records ORDER BY record_date,
      CASE period WHEN 'morning' THEN 0 ELSE 1 END`,
  );

  return rows.map(decodeRecord);
}

export async function readEntryRecords(date: string, period: RecordPeriod): Promise<EntryRecords> {
  if (!isLocalDateKey(date) || !isRecordPeriod(period)) {
    throw new Error('INVALID_RECORD_QUERY');
  }

  const db = await getAppDatabase();

  const rows = await db.getAllAsync<RecordRow>(
    `SELECT * FROM weight_records WHERE period = ? AND (record_date = ? OR record_date =
      (SELECT MAX(record_date) FROM weight_records WHERE period = ? AND record_date < ?))`,
    period,
    date,
    period,
    date,
  );

  const records = rows.map(decodeRecord);

  return {
    current: records.find((record) => record.date === date) ?? null,
    previous: records.find((record) => record.date !== date) ?? null,
  };
}

/** 补录按记录日期排序，同一天晨重在晚重之前，不按插入时间排列。 */
export async function readDayRecords(date: string): Promise<DayRecords> {
  if (!isLocalDateKey(date)) {
    throw new Error('INVALID_RECORD_QUERY');
  }

  const db = await getAppDatabase();
  const yesterday = previousLocalDate(date);

  const rows = await db.getAllAsync<RecordRow>(
    `SELECT * FROM weight_records WHERE record_date = ? OR (record_date = ? AND period = 'evening')
      OR rowid = (SELECT rowid FROM weight_records WHERE record_date <= ?
        ORDER BY record_date DESC, CASE period WHEN 'evening' THEN 1 ELSE 0 END DESC LIMIT 1)
      OR rowid = (SELECT rowid FROM weight_records WHERE record_date <= ?
        ORDER BY record_date ASC, CASE period WHEN 'evening' THEN 1 ELSE 0 END ASC LIMIT 1)
      ORDER BY record_date DESC, CASE period WHEN 'evening' THEN 1 ELSE 0 END DESC`,
    date,
    yesterday,
    date,
    date,
  );

  const records = rows.map(decodeRecord);

  return {
    date,
    morning: records.find((record) => record.date === date && record.period === 'morning') ?? null,
    evening: records.find((record) => record.date === date && record.period === 'evening') ?? null,

    lastNight:
      records.find((record) => record.date === yesterday && record.period === 'evening') ?? null,

    latest: records[0] ?? null,
    first: records.at(-1) ?? null,
  };
}

/**
 * 按日历日范围读取真实体重记录，供趋势页与历史页复用。
 * 趋势 Controller 传入本周、本月及比较周期的合并范围，单条参数化 SELECT 提供一致快照；
 * 周月均值、极值和差额在趋势纯模型中派生，此处不写入统计缓存或修改记录。
 * 查询复用已有 (record_date, period) 主键索引，按日期和时段返回。
 */
export async function readWeightRange(start: string, end: string): Promise<WeightRecord[]> {
  // BETWEEN 包含首尾日，70 个日历日对应 69 天的时间差；限制查询规模并拒绝倒置范围。
  // 日期仅作为当地记录标签比较，UTC 中午用于算日差，不按测量时间戳重新分组。
  const spanMs = Date.parse(`${end}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`);

  if (!isLocalDateKey(start) || !isLocalDateKey(end) || spanMs < 0 || spanMs >= 70 * 86_400_000) {
    throw new Error('INVALID_RECORD_RANGE');
  }

  const db = await getAppDatabase();

  const rows = await db.getAllAsync<RecordRow>(
    `SELECT * FROM weight_records WHERE record_date BETWEEN ? AND ?
      ORDER BY record_date, period`,
    start,
    end,
  );

  // decodeRecord 将 SQLite 列名转为领域字段并校验内容；异常上抛给页面的读取错误流程。
  return rows.map(decodeRecord);
}

/** 单次 SQLite 快照最多包含 62 条月内记录和晨晚各一条前序记录。 */
export async function readCalendarMonth(month: string): Promise<WeightRecord[]> {
  if (!isLocalDateKey(`${month}-01`) || month < '0001-01') {
    throw new Error('INVALID_CALENDAR_MONTH');
  }

  const { start, end } = localMonthRange(`${month}-01`);
  const db = await getAppDatabase();

  const rows = await db.getAllAsync<RecordRow>(
    `SELECT * FROM weight_records WHERE record_date BETWEEN ? AND ?
      OR (period = 'morning' AND record_date =
        (SELECT MAX(record_date) FROM weight_records WHERE period = 'morning' AND record_date < ?))
      OR (period = 'evening' AND record_date =
        (SELECT MAX(record_date) FROM weight_records WHERE period = 'evening' AND record_date < ?))
      ORDER BY record_date, period`,
    start,
    end,
    start,
    start,
  );

  return rows.map(decodeRecord);
}

/** COMMIT 后成功回读才发布保存成功；mutation ID 保证未知结果下重试幂等。 */
export async function saveWeightRecord(command: SaveWeightCommand): Promise<SaveWeightResult> {
  const revision = (command.expectedRevision ?? 0) + 1;

  if (
    !isWeightRecordValid({ ...command, revision }) ||
    command.date > localDateKey(new Date()) ||
    (command.expectedRevision !== null &&
      (!Number.isSafeInteger(command.expectedRevision) || command.expectedRevision < 1)) ||
    (command.expectedRevision === null
      ? command.expectedMutationId !== null
      : !isRecordMutationId(command.expectedMutationId))
  ) {
    throw new Error('INVALID_WEIGHT_COMMAND');
  }

  const db = await getAppDatabase();
  let conflict = false;

  await db.withExclusiveTransactionAsync(async (txn) => {
    const settings = await txn.getFirstAsync<{ id: number }>(
      'SELECT id FROM app_settings WHERE id = 1',
    );

    if (!settings) {
      throw new Error('MISSING_SAVED_SETTINGS');
    }

    const row = await txn.getFirstAsync<RecordRow>(
      'SELECT * FROM weight_records WHERE record_date = ? AND period = ?',
      command.date,
      command.period,
    );

    const existing = row ? decodeRecord(row) : null;

    if (existing?.mutationId === command.mutationId) {
      return;
    }

    if (
      (existing?.revision ?? null) !== command.expectedRevision ||
      (existing?.mutationId ?? null) !== command.expectedMutationId
    ) {
      conflict = true;

      return;
    }

    if (existing) {
      await txn.runAsync(
        `UPDATE weight_records SET weight_grams = ?, updated_at = ?, revision = ?, mutation_id = ?
        WHERE record_date = ? AND period = ?`,
        command.grams,
        command.updatedAt,
        revision,
        command.mutationId,
        command.date,
        command.period,
      );
    } else {
      await txn.runAsync(
        `INSERT INTO weight_records (record_date, period, weight_grams, recorded_at, utc_offset_minutes, updated_at, revision, mutation_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        command.date,
        command.period,
        command.grams,
        command.recordedAt,
        command.utcOffsetMinutes,
        command.updatedAt,
        revision,
        command.mutationId,
      );
    }
  });

  if (conflict) {
    return { kind: 'conflict' };
  }

  const row = await db.getFirstAsync<RecordRow>(
    'SELECT * FROM weight_records WHERE record_date = ? AND period = ?',
    command.date,
    command.period,
  );

  if (!row) {
    throw new Error('MISSING_COMMITTED_WEIGHT');
  }

  const saved = decodeRecord(row);

  return saved.mutationId === command.mutationId
    ? { kind: 'saved', record: saved }
    : { kind: 'conflict' };
}
