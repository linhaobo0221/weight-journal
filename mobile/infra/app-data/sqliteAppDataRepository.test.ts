/// <reference types="node" />
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { calculateEstimatedBmi } from '@/shared/utils/calculateEstimatedBmi';
import { createTestBackup, createTestSettings } from '@/test/fixtures/appData';

import type { AppBackupSnapshot, SaveWeightRecordInput } from './appDataTypes';
import { createSqliteAppDataRepository } from './sqliteAppDataRepository';

vi.mock('expo-sqlite', () => ({ openDatabaseAsync: vi.fn() }));

const connections: DatabaseSync[] = [];

// Execute the production SQL against SQLite, adapting only Expo's async interface.
function createTestRepository() {
  const connection = new DatabaseSync(':memory:');
  connections.push(connection);
  const database = {
    closeAsync: async () => connection.close(),
    execAsync: async (sql: string) => connection.exec(sql),
    getAllAsync: async (sql: string, params: SQLInputValue[] = []) =>
      connection.prepare(sql).all(...params),
    getFirstAsync: async (sql: string, params: SQLInputValue[] = []) =>
      connection.prepare(sql).get(...params) ?? null,
    prepareAsync: async (sql: string) => {
      const statement = connection.prepare(sql);
      return {
        executeAsync: async (params: SQLInputValue[]) => statement.run(...params),
        finalizeAsync: async () => undefined,
      };
    },
    runAsync: async (sql: string, params: SQLInputValue[] = []) =>
      connection.prepare(sql).run(...params),
    withTransactionAsync: async (operation: () => Promise<void>) => {
      connection.exec('BEGIN');
      try {
        await operation();
        connection.exec('COMMIT');
      } catch (error: unknown) {
        connection.exec('ROLLBACK');
        throw error;
      }
    },
  };
  vi.mocked(openDatabaseAsync).mockResolvedValue(database as unknown as SQLiteDatabase);
  return { connection, database, repository: createSqliteAppDataRepository() };
}

function entry(period: 'morning' | 'evening', weight: string): SaveWeightRecordInput {
  return {
    dateKey: '2026-09-03',
    period,
    record: { recordedAt: new Date('2026-09-03T01:00:00.000Z'), weight },
  };
}

afterEach(() => {
  for (const connection of connections.splice(0)) {
    if (connection.isOpen) connection.close();
  }
});

describe('SQLite repository regression contract', () => {
  it('starts empty, migrates in place and does not retain the retired recommendation table', async () => {
    const { connection, repository } = createTestRepository();
    expect(await repository.loadSettings()).toEqual(createTestSettings());
    expect(await repository.loadTodaySnapshot('2026-09-03')).toEqual({
      dayRecords: { dateKey: '2026-09-03', morningRecord: null, eveningRecord: null },
      firstWeightRecord: null,
      latestWeightRecord: null,
      previousEveningRecord: null,
      settings: createTestSettings(),
    });
    expect(
      connection
        .prepare("SELECT name FROM sqlite_master WHERE name = 'diet_recommendations'")
        .get(),
    ).toBeUndefined();
    expect(connection.prepare('PRAGMA user_version').get()).toMatchObject({ user_version: 5 });
  });

  it('keeps the first-created record as goal progress start while saving an edit time separately', async () => {
    const { repository } = createTestRepository();
    await repository.saveWeightRecord({
      ...entry('morning', '61.8'),
      record: { weight: '61.8', recordedAt: new Date('2026-09-03T00:00:00.000Z') },
    });
    await repository.saveWeightRecord({
      ...entry('evening', '62.4'),
      record: { weight: '62.4', recordedAt: new Date('2026-09-03T01:00:00.000Z') },
    });
    await repository.saveWeightRecord({
      dateKey: '2026-08-01',
      period: 'morning',
      record: { weight: '80.0', recordedAt: new Date('2026-09-04T00:00:00Z') },
    });
    const progress = await repository.loadGoalProgressSnapshot();
    expect(progress.firstWeightRecord?.weight).toBe('61.8');
    expect(progress.latestWeightRecord?.weight).toBe('62.4');
    await repository.saveWeightRecord({
      ...entry('morning', '61.0'),
      record: { weight: '61.0', recordedAt: new Date('2026-09-05T23:00:00.000Z') },
    });
    const editedDay = await repository.loadDayRecords('2026-09-03');
    expect(editedDay.morningRecord?.recordedAt.toISOString()).toBe('2026-09-05T23:00:00.000Z');
    expect((await repository.loadGoalProgressSnapshot()).firstWeightRecord?.weight).toBe('61.0');
    const backupRecord = (await repository.loadBackupSnapshot()).weightRecords.find(
      (record) => record.dateKey === '2026-09-03' && record.period === 'morning',
    );
    expect(backupRecord?.createdAt.toISOString()).toBe('2026-09-03T00:00:00.000Z');
    expect(backupRecord?.recordedAt.toISOString()).toBe('2026-09-05T23:00:00.000Z');
    await repository.deleteDayRecords('2026-09-03');
    expect((await repository.loadGoalProgressSnapshot()).firstWeightRecord?.weight).toBe('80.0');
    await repository.deleteDayRecords('2026-08-01');
    expect(await repository.loadLatestWeightRecord()).toBeNull();
  });

  it('only uses the immediately previous evening and returns inclusive ranges newest first', async () => {
    const { repository } = createTestRepository();
    await repository.saveWeightRecord({ ...entry('evening', '61.0'), dateKey: '2026-08-31' });
    await repository.saveWeightRecord({ ...entry('morning', '60.0'), dateKey: '2026-09-02' });
    await repository.saveWeightRecord(entry('morning', '59.0'));
    expect((await repository.loadTodaySnapshot('2026-09-03')).previousEveningRecord).toBeNull();
    expect((await repository.loadTodaySnapshot('2026-09-01')).previousEveningRecord?.weight).toBe(
      '61.0',
    );
    expect(
      (
        await repository.loadDateRangeRecords({
          startDateKey: '2026-09-02',
          endDateKey: '2026-09-03',
        })
      ).map((day) => day.dateKey),
    ).toEqual(['2026-09-03', '2026-09-02']);
    expect(() =>
      repository.loadDateRangeRecords({ startDateKey: '2026-09-03', endDateKey: '2026-09-02' }),
    ).toThrow('Invalid recording date range');
  });

  it('copies input timestamps before queuing and never shares mutable read results', async () => {
    const { repository } = createTestRepository();
    const input = entry('morning', '61.8000');
    const saving = repository.saveWeightRecord(input);
    input.record.recordedAt.setUTCFullYear(2000);
    input.record.weight = '80.0';
    const saved = await saving;
    expect(saved.weight).toBe('61.8');
    expect(saved.recordedAt.toISOString()).toBe('2026-09-03T01:00:00.000Z');
    saved.recordedAt.setUTCFullYear(1990);
    const read = await repository.loadDayRecords(input.dateKey);
    expect(read.morningRecord?.recordedAt.toISOString()).toBe('2026-09-03T01:00:00.000Z');
    read.morningRecord?.recordedAt.setUTCFullYear(1980);
    expect(
      (await repository.loadDayRecords(input.dateKey)).morningRecord?.recordedAt.toISOString(),
    ).toBe('2026-09-03T01:00:00.000Z');
  });

  it('copies restore input before queuing and rejects duplicate entries before changing data', async () => {
    const { repository } = createTestRepository();
    const snapshot = createTestBackup();
    const expected = createTestBackup();
    expected.weightRecords = [...expected.weightRecords].reverse();
    const restoring = repository.restoreBackupSnapshot(snapshot);
    snapshot.settings.heightCm = '100.0';
    snapshot.weightRecords[0].createdAt.setUTCFullYear(1990);
    snapshot.weightRecords[0].recordedAt.setUTCFullYear(1990);
    await restoring;
    expect(await repository.loadBackupSnapshot()).toEqual(expected);
    const duplicate = {
      ...expected,
      weightRecords: [expected.weightRecords[0], expected.weightRecords[0]],
    };
    expect(() => repository.restoreBackupSnapshot(duplicate)).toThrow(
      'Backup contains duplicate weight records',
    );
    expect(await repository.loadBackupSnapshot()).toEqual(expected);
  });

  it('validates canonical kilograms independently of one-decimal display input', async () => {
    const { repository } = createTestRepository();
    expect(await repository.saveTargetWeight(' 045.3592 ')).toBe('45.3592');
    for (const weight of ['0', '999.91', '1000', '58.', '1.12345', '1e2', '-1', 'Infinity']) {
      expect(() => repository.saveWeightRecord(entry('morning', weight))).toThrow(
        'Invalid weight value',
      );
    }
    expect(() =>
      repository.saveWeightRecord({ ...entry('morning', '61.8'), dateKey: '2025-02-29' }),
    ).toThrow('Invalid recording date key');
    expect((await repository.loadSettings()).targetWeight).toBe('45.3592');
  });

  it('rolls back an enabled/time preference together and still processes later operations', async () => {
    const { connection, repository } = createTestRepository();
    await repository.loadSettings();
    connection.exec(`CREATE TEMP TRIGGER reject_reminder_time BEFORE INSERT ON app_settings
      WHEN NEW.key = 'morning_reminder_time' AND NEW.value = '08:00'
      BEGIN SELECT RAISE(ABORT, 'Injected time failure'); END;`);
    await expect(
      repository.saveReminderPreference('morning', { enabled: false, reminderTime: '08:00' }),
    ).rejects.toThrow('Injected time failure');
    expect(await repository.loadSettings()).toMatchObject({
      morningReminderEnabled: true,
      morningReminderTime: '07:00',
    });
    await repository.saveReminderPreference('morning', { enabled: false, reminderTime: '09:00' });
    expect(await repository.loadSettings()).toMatchObject({
      morningReminderEnabled: false,
      morningReminderTime: '09:00',
    });
  });

  it('retries opening after a failure instead of retaining a rejected connection promise', async () => {
    const { database, repository } = createTestRepository();
    vi.mocked(openDatabaseAsync).mockRejectedValueOnce(new Error('Injected open failure'));
    await expect(repository.loadSettings()).rejects.toThrow('Injected open failure');
    vi.mocked(openDatabaseAsync).mockResolvedValue(database as unknown as SQLiteDatabase);
    expect(await repository.loadSettings()).toEqual(createTestSettings());
    expect(openDatabaseAsync).toHaveBeenCalledTimes(2);
  });

  it('finalizes the restore statement even when inserting a record fails', async () => {
    const { database, repository } = createTestRepository();
    await repository.loadSettings();
    const finalizeAsync = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(database, 'prepareAsync').mockResolvedValueOnce({
      executeAsync: vi.fn().mockRejectedValue(new Error('Injected statement failure')),
      finalizeAsync,
    });
    await expect(repository.restoreBackupSnapshot(createTestBackup())).rejects.toThrow(
      'Injected statement failure',
    );
    expect(finalizeAsync).toHaveBeenCalledOnce();
    expect((await repository.loadBackupSnapshot()).weightRecords).toEqual([]);
    expect(await repository.loadSettings()).toEqual(createTestSettings());
  });
});

describe('SQLite height snapshots and language preference', () => {
  it('migrates a version 3 database without inventing height and retains its original creation time', async () => {
    const { connection, repository } = createTestRepository();
    // This is the actual pre-feature schema, including a legacy weight entry.
    connection.exec(`
      CREATE TABLE app_settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
      CREATE TABLE weight_records (
        recording_date TEXT NOT NULL,
        period TEXT NOT NULL CHECK (period IN ('morning', 'evening')),
        weight TEXT NOT NULL,
        recorded_at TEXT NOT NULL,
        PRIMARY KEY (recording_date, period)
      );
      INSERT INTO app_settings VALUES ('onboarding_completed', '1');
      INSERT INTO weight_records VALUES ('2026-09-03', 'morning', '61.8', '2026-09-03T01:00:00.000Z');
      PRAGMA user_version = 3;
    `);

    const settings = await repository.loadSettings();
    expect(settings).toMatchObject({
      heightCm: null,
      languagePreference: 'system',
      onboardingCompleted: true,
    });
    await repository.saveHeightCm('170');
    const day = await repository.loadDayRecords('2026-09-03');
    expect(day.morningRecord).toEqual({
      ...entry('morning', '61.8').record,
      heightCmSnapshot: null,
    });
    expect(calculateEstimatedBmi(day.morningRecord)).toBeNull();
    expect(connection.prepare('PRAGMA user_version').get()).toMatchObject({ user_version: 5 });
    expect(
      connection.prepare('SELECT created_at FROM weight_records WHERE period = ?').get('morning'),
    ).toMatchObject({ created_at: '2026-09-03T01:00:00.000Z' });
  });

  it('captures the height at each serialized save and keeps older BMI stable after changes', async () => {
    const { repository } = createTestRepository();
    // Queue without awaiting each action, as rapid page actions may do.
    const actions = [
      repository.saveHeightCm('170'),
      repository.saveWeightRecord(entry('morning', '61.8')),
      repository.saveHeightCm('180.0'),
      repository.saveWeightRecord(entry('evening', '62.4')),
      repository.saveHeightCm(null),
    ];
    await Promise.all(actions);

    const day = await repository.loadDayRecords('2026-09-03');
    expect(day.morningRecord?.heightCmSnapshot).toBe('170.0');
    expect(day.eveningRecord?.heightCmSnapshot).toBe('180.0');
    expect(calculateEstimatedBmi(day.morningRecord)).toBe('21.4');
    expect(calculateEstimatedBmi(day.eveningRecord)).toBe('19.3');
    expect((await repository.loadSettings()).heightCm).toBeNull();

    // An explicit edit refreshes only that entry's snapshot, including a cleared height.
    await repository.saveWeightRecord(entry('evening', '62.5'));
    const edited = await repository.loadDayRecords('2026-09-03');
    expect(edited.morningRecord).toEqual(day.morningRecord);
    expect(edited.eveningRecord?.heightCmSnapshot).toBeNull();
    expect(calculateEstimatedBmi(edited.eveningRecord)).toBeNull();
  });

  it('round-trips distinct historical heights instead of replacing them with the current height', async () => {
    const { repository } = createTestRepository();
    await repository.saveHeightCm('170');
    await repository.saveWeightRecord(entry('morning', '61.8'));
    await repository.saveHeightCm(null);
    await repository.saveWeightRecord(entry('evening', '62.4'));
    await repository.saveHeightCm('180');
    await repository.saveLanguagePreference('ja');
    const snapshot = await repository.loadBackupSnapshot();

    await repository.saveHeightCm('160');
    await repository.saveLanguagePreference('en');
    await repository.restoreBackupSnapshot(snapshot);
    expect(await repository.loadBackupSnapshot()).toEqual(snapshot);
    const today = await repository.loadTodaySnapshot('2026-09-03');
    expect(today.dayRecords.morningRecord?.heightCmSnapshot).toBe('170.0');
    expect(today.dayRecords.eveningRecord?.heightCmSnapshot).toBeNull();
    expect(today.settings).toMatchObject({ heightCm: '180.0', languagePreference: 'ja' });
    expect(
      (
        await repository.loadDateRangeRecords({
          startDateKey: '2026-09-03',
          endDateKey: '2026-09-03',
        })
      )[0],
    ).toEqual(today.dayRecords);
    const progress = await repository.loadGoalProgressSnapshot();
    expect(progress.firstWeightRecord?.heightCmSnapshot).toBe('170.0');
    expect(progress.latestWeightRecord?.heightCmSnapshot).toBeNull();
  });

  it('rolls back settings and entries together when a restore fails partway through', async () => {
    const { connection, repository } = createTestRepository();
    await repository.saveHeightCm('170');
    await repository.saveLanguagePreference('zh-CN');
    await repository.saveWeightRecord(entry('morning', '61.8'));
    const original = await repository.loadBackupSnapshot();
    connection.exec(`
      CREATE TEMP TRIGGER reject_test_weight BEFORE INSERT ON weight_records
      WHEN NEW.weight = '99.9'
      BEGIN SELECT RAISE(ABORT, 'Injected write failure'); END;
    `);
    const replacement: AppBackupSnapshot = {
      settings: { ...original.settings, heightCm: '180.0', languagePreference: 'en' },
      weightRecords: [
        {
          ...original.weightRecords[0],
          heightCmSnapshot: '180.0',
          weight: '70.0',
        },
        { ...original.weightRecords[0], period: 'evening', weight: '99.9', heightCmSnapshot: null },
      ],
    };

    await expect(repository.restoreBackupSnapshot(replacement)).rejects.toThrow(
      'Injected write failure',
    );
    expect(await repository.loadBackupSnapshot()).toEqual(original);
    // The serialized repository remains usable after the rejected operation.
    await repository.saveLanguagePreference('system');
    expect((await repository.loadSettings()).languagePreference).toBe('system');
  });

  it('rejects invalid heights before touching persisted settings', async () => {
    const { repository } = createTestRepository();
    await repository.saveHeightCm('170.5');
    for (const height of ['', '0', '-170', 'Infinity', '170.55', '1000']) {
      expect(() => repository.saveHeightCm(height)).toThrow('Invalid height value');
    }
    expect((await repository.loadSettings()).heightCm).toBe('170.5');
  });
});
