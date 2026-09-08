import type { SQLiteDatabase } from 'expo-sqlite';
import { isWeightRecordValid, type WeightRecord } from '../model/weightRecord';
import { readAllWeightRecordsFromDatabase } from './weightRecords';

type RestoreRecordsInput = Readonly<{
  database: SQLiteDatabase;
  records: readonly Readonly<WeightRecord>[];
}>;

/** 调用方必须使用同一个独占事务包住记录替换与设置更新。 */
export async function replaceWeightRecordsInTransaction({
  database,
  records,
}: RestoreRecordsInput): Promise<void> {
  if (!(await database.isInTransactionAsync()) || !records.every(isWeightRecordValid)) {
    throw new Error('INVALID_RESTORE_TRANSACTION');
  }

  await database.runAsync('DELETE FROM weight_records');

  for (let offset = 0; offset < records.length; offset += 64) {
    const batch = records.slice(offset, offset + 64);
    const placeholders = batch.map(() => '(?, ?, ?, ?, ?, ?, ?, ?)').join(', ');

    const parameters = batch.flatMap((record) => [
      record.date,
      record.period,
      record.grams,
      record.recordedAt,
      record.utcOffsetMinutes,
      record.updatedAt,
      record.revision,
      record.mutationId,
    ]);

    // 每批不超过 512 个绑定参数，不把输入的日期或文字拼进 SQL。
    await database.runAsync(
      `INSERT INTO weight_records
        (record_date, period, weight_grams, recorded_at, utc_offset_minutes, updated_at, revision, mutation_id)
        VALUES ${placeholders}`,
      parameters,
    );
  }
}

function recordsEqual({
  actual,
  expected,
}: Readonly<{ actual: WeightRecord; expected: Readonly<WeightRecord> | undefined }>): boolean {
  return (
    expected !== undefined &&
    actual.date === expected.date &&
    actual.period === expected.period &&
    actual.grams === expected.grams &&
    actual.recordedAt === expected.recordedAt &&
    actual.utcOffsetMinutes === expected.utcOffsetMinutes &&
    actual.updatedAt === expected.updatedAt &&
    actual.revision === expected.revision &&
    actual.mutationId === expected.mutationId
  );
}

/** 回读全量字段，不能只用条数相同就承诺恢复成功。 */
export async function restoredWeightRecordsMatch({
  database,
  records,
}: RestoreRecordsInput): Promise<boolean> {
  const actual = await readAllWeightRecordsFromDatabase(database);

  if (actual.length !== records.length) {
    return false;
  }

  const expected = new Map(records.map((record) => [`${record.date}/${record.period}`, record]));

  return actual.every((record) =>
    recordsEqual({ actual: record, expected: expected.get(`${record.date}/${record.period}`) }),
  );
}
