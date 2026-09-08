import type { SQLiteDatabase } from 'expo-sqlite';
import { recordIndexes } from './databaseSchema';

export const schemaVersion = 2;

type RecordIndex = keyof typeof recordIndexes;

export type SchemaPlan = {
  kind: 'create' | 'upgrade' | 'ready';
  createRecords: boolean;
  missingIndexes: RecordIndex[];
};

type Column = {
  name: string;
  type: string;
  notnull: number;
  pk: number;
  dflt_value: string | null;
  hidden: number;
};

// Column name, declared type, NOT NULL, primary-key ordinal, optional default expression.
type ColumnContract = readonly [string, 'INTEGER' | 'TEXT', 0 | 1, number, string?];

const settingsColumns: readonly ColumnContract[] = [
  ['id', 'INTEGER', 0, 1],
  ['language_preference', 'TEXT', 1, 0],
  ['weight_unit', 'TEXT', 1, 0],
  ['height_cm', 'INTEGER', 0, 0],
  ['goal_weight_grams', 'INTEGER', 0, 0],
  ['morning_reminder_enabled', 'INTEGER', 1, 0],
  ['morning_reminder_minute', 'INTEGER', 1, 0],
  ['evening_reminder_enabled', 'INTEGER', 1, 0],
  ['evening_reminder_minute', 'INTEGER', 1, 0],
  ['notification_authorization', 'TEXT', 1, 0],
  ['notification_allowed', 'INTEGER', 0, 0],
  ['notification_can_ask_again', 'INTEGER', 0, 0],
  ['notification_last_choice', 'TEXT', 1, 0],
  ['notification_checked_at', 'INTEGER', 0, 0],
  ['notification_sync_state', 'TEXT', 1, 0, "'pending'"],
  ['notification_synced_at', 'INTEGER', 0, 0],
  ['onboarding_completed_at', 'INTEGER', 1, 0],
  ['updated_at', 'INTEGER', 1, 0],
];

const recordColumns: readonly ColumnContract[] = [
  ['record_date', 'TEXT', 1, 1],
  ['period', 'TEXT', 1, 2],
  ['weight_grams', 'INTEGER', 1, 0],
  ['recorded_at', 'INTEGER', 1, 0],
  ['utc_offset_minutes', 'INTEGER', 1, 0],
  ['updated_at', 'INTEGER', 1, 0],
  ['revision', 'INTEGER', 1, 0],
  ['mutation_id', 'TEXT', 1, 0],
];

type Index = { name: string; unique: number; origin: string; partial: number };

type IndexColumn = { name: string | null; desc: number; coll: string };

const indexNames = Object.keys(recordIndexes) as RecordIndex[];

function normalizeDefault(value: string | null): string | null {
  if (value === null) return null;

  let expression = value.trim();

  while (expression.startsWith('(') && expression.endsWith(')')) {
    expression = expression.slice(1, -1).trim();
  }

  return expression === '"pending"' ? "'pending'" : expression;
}

async function inspectTable(
  db: SQLiteDatabase,
  table: 'app_settings' | 'weight_records',
  contract: readonly ColumnContract[],
): Promise<Index[]> {
  const errorCode =
    table === 'app_settings' ? 'SETTINGS_COLUMN_CONTRACT' : 'RECORDS_COLUMN_CONTRACT';

  const columns = await db.getAllAsync<Column>('SELECT * FROM pragma_table_xinfo(?)', table);

  if (
    columns.length !== contract.length ||
    !contract.every(([name, type, notNull, primaryKey, defaultValue]) =>
      columns.some(
        (column) =>
          column.name.toLowerCase() === name &&
          column.type.toUpperCase() === type &&
          (column.notnull === notNull || (name === 'id' && column.notnull === 1)) &&
          column.pk === primaryKey &&
          column.hidden === 0 &&
          normalizeDefault(column.dflt_value) === (defaultValue ?? null),
      ),
    )
  ) {
    throw new Error(errorCode);
  }

  // These adapters rely on rowid ordering and have no foreign-key or extra uniqueness contract.
  await db.getAllAsync(`SELECT rowid FROM ${table} LIMIT 0`);

  const foreignKeys = await db.getAllAsync('SELECT * FROM pragma_foreign_key_list(?)', table);
  const indexes = await db.getAllAsync<Index>('SELECT * FROM pragma_index_list(?)', table);

  if (foreignKeys.length || indexes.some((index) => index.unique && index.origin !== 'pk')) {
    throw new Error(errorCode);
  }

  return indexes;
}

/** Read actual structure; SQL formatting and harmless ordinary indexes are not schema versions. */
export async function inspectSchema(db: SQLiteDatabase): Promise<SchemaPlan> {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');

  if (!version || ![0, 1, schemaVersion].includes(version.user_version)) {
    throw new Error('SETTINGS_SCHEMA_VERSION');
  }

  const objects = await db.getAllAsync<{ name: string; type: string; tbl_name: string }>(
    "SELECT name, type, tbl_name FROM sqlite_master WHERE name NOT GLOB 'sqlite_*'",
  );

  if (version.user_version === 0 && objects.length === 0) {
    return { kind: 'create', createRecords: true, missingIndexes: [...indexNames] };
  }

  const tables = objects.filter((object) => object.type === 'table');

  if (
    !tables.some((table) => table.name.toLowerCase() === 'app_settings') ||
    objects.some(
      (object) =>
        !['table', 'index'].includes(object.type) ||
        !['app_settings', 'weight_records'].includes(object.tbl_name.toLowerCase()),
    )
  ) {
    throw new Error('SETTINGS_SCHEMA_OBJECTS');
  }

  await inspectTable(db, 'app_settings', settingsColumns);

  const createRecords = !tables.some((table) => table.name.toLowerCase() === 'weight_records');
  const indexes = createRecords ? [] : await inspectTable(db, 'weight_records', recordColumns);
  const missingIndexes: RecordIndex[] = [];

  for (const name of indexNames) {
    const index = indexes.find((candidate) => candidate.name.toLowerCase() === name);

    if (!index) {
      // Index names are database-wide; never overwrite a same-name object on another table.
      if (objects.some((object) => object.name.toLowerCase() === name)) {
        throw new Error('RECORDS_INDEX_CONTRACT');
      }

      missingIndexes.push(name);

      continue;
    }

    const columns = await db.getAllAsync<IndexColumn>(
      'SELECT name, "desc", coll FROM pragma_index_xinfo(?) WHERE "key" = 1 ORDER BY seqno',
      index.name,
    );

    const expected = recordIndexes[name].columns;

    if (
      index.unique !== 0 ||
      index.partial !== 0 ||
      columns.length !== expected.length ||
      !columns.every(
        (column, position) =>
          column.name?.toLowerCase() === expected[position] &&
          column.desc === 0 &&
          column.coll.toUpperCase() === 'BINARY',
      )
    ) {
      throw new Error('RECORDS_INDEX_CONTRACT');
    }
  }

  return {
    kind:
      version.user_version === schemaVersion && !createRecords && missingIndexes.length === 0
        ? 'ready'
        : 'upgrade',

    createRecords,
    missingIndexes,
  };
}
