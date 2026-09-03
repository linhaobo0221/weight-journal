import { describe, expect, it, vi } from 'vitest';

import { createTestBackup, createTestWeight } from '@/test/fixtures/appData';

import { appDataRepository } from './appDataRepository';

const persistence = vi.hoisted(() => ({
  deleteDayRecords: vi.fn(),
  restoreBackupSnapshot: vi.fn(),
  saveHeightCm: vi.fn(),
  saveWeightRecord: vi.fn(),
}));
vi.mock('./sqliteAppDataRepository', () => ({ createSqliteAppDataRepository: () => persistence }));

describe('repository invalidation boundary', () => {
  it('only publishes a scope after persistence succeeds and returns the saved result', async () => {
    const saved = Promise.withResolvers<string | null>();
    persistence.saveHeightCm.mockReturnValue(saved.promise);
    const listener = vi.fn();
    const unsubscribe = appDataRepository.subscribe(listener);
    try {
      const saving = appDataRepository.saveHeightCm('170');
      expect(listener).not.toHaveBeenCalled();
      saved.resolve('170.0');
      expect(await saving).toBe('170.0');
      expect(listener.mock.calls).toEqual([[{ type: 'settings' }]]);
      unsubscribe();
      await appDataRepository.saveHeightCm('170');
      expect(listener).toHaveBeenCalledOnce();
    } finally {
      unsubscribe();
    }
  });

  it('does not publish a change for a rejected persistence operation', async () => {
    const listener = vi.fn();
    const unsubscribe = appDataRepository.subscribe(listener);
    try {
      persistence.deleteDayRecords.mockRejectedValue(new Error('Injected deletion failure'));
      await expect(appDataRepository.deleteDayRecords('2026-09-03')).rejects.toThrow(
        'Injected deletion failure',
      );
      expect(listener).not.toHaveBeenCalled();
    } finally {
      unsubscribe();
    }
  });

  it('does not put weights, heights or timestamps into change events', async () => {
    const record = createTestWeight();
    persistence.saveWeightRecord.mockResolvedValue(record);
    const listener = vi.fn();
    const unsubscribe = appDataRepository.subscribe(listener);
    try {
      await appDataRepository.saveWeightRecord({
        dateKey: '2026-09-03',
        period: 'morning',
        record,
      });
      await appDataRepository.restoreBackupSnapshot(createTestBackup());
      expect(listener.mock.calls).toEqual([
        [{ type: 'weight-record', dateKey: '2026-09-03' }],
        [{ type: 'all' }],
      ]);
    } finally {
      unsubscribe();
    }
  });
});
