import { getAppDatabase } from '@/features/settings';
import { isLocalDateKey } from '@/shared/utils/localDate';
import {
  type DeleteWeightDayCommand,
  isRecordMutationId,
  isRecordPeriod,
} from '../model/weightRecord';

type StoredVersion = { period: string; revision: number; mutation_id: string };

type DeleteResult = { kind: 'deleted' | 'conflict' };

/** Delete only the exact day snapshot the user confirmed; COMMIT + absence is success. */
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

    if (!settings) throw new Error('MISSING_SAVED_SETTINGS');

    const current = await txn.getAllAsync<StoredVersion>(
      'SELECT period, revision, mutation_id FROM weight_records WHERE record_date = ?',
      date,
    );

    // An uncertain previous COMMIT may already have removed this exact day.
    if (current.length === 0) return;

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

  if (conflict) return { kind: 'conflict' };

  const remaining = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM weight_records WHERE record_date = ?',
    date,
  );

  if (!remaining) throw new Error('MISSING_DELETE_READBACK');

  return { kind: remaining.count === 0 ? 'deleted' : 'conflict' };
}
