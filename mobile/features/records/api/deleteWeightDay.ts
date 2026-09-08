import { getAppDatabase } from '@/features/settings';
import { isLocalDateKey } from '@/shared/utils/localDate';
import {
  type DeleteWeightDayCommand,
  isRecordMutationId,
  isRecordPeriod,
} from '../model/weightRecord';

type StoredVersion = { period: string; revision: number; mutation_id: string };

type DeleteResult = { kind: 'deleted' | 'conflict' };

/** 仅删除用户确认的单日版本集合；COMMIT 后回读确认为空才算成功。 */
export async function deleteWeightDay(command: DeleteWeightDayCommand): Promise<DeleteResult> {
  const { date, expected } = command;

  if (
    !isLocalDateKey(date) ||
    expected.length < 1 ||
    expected.length > 2 ||
    new Set(expected.map((record) => record.period)).size !== expected.length ||
    expected.some(
      (record) =>
        !isRecordPeriod(record.period) ||
        !Number.isSafeInteger(record.revision) ||
        record.revision < 1 ||
        !isRecordMutationId(record.mutationId),
    )
  ) {
    throw new Error('INVALID_DELETE_COMMAND');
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

    const current = await txn.getAllAsync<StoredVersion>(
      'SELECT period, revision, mutation_id FROM weight_records WHERE record_date = ?',
      date,
    );

    // 前次结果不确定的 COMMIT 可能已删除该版本的记录，重试先核对现状。
    if (current.length === 0) {
      return;
    }

    if (
      current.length !== expected.length ||
      current.some(
        (row) =>
          !expected.some(
            (record) =>
              record.period === row.period &&
              record.revision === row.revision &&
              record.mutationId === row.mutation_id,
          ),
      )
    ) {
      conflict = true;

      return;
    }

    await txn.runAsync('DELETE FROM weight_records WHERE record_date = ?', date);
  });

  if (conflict) {
    return { kind: 'conflict' };
  }

  const remaining = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM weight_records WHERE record_date = ?',
    date,
  );

  if (!remaining) {
    throw new Error('MISSING_DELETE_READBACK');
  }

  return { kind: remaining.count === 0 ? 'deleted' : 'conflict' };
}
