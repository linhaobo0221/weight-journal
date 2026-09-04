/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import { reminderService } from '@/infra/reminders/reminderService';
import { createTestBackup } from '@/test/fixtures/appData';

import { backupImageModule } from './backupImageModule';
import { createBackupSummary } from './data/backupDocument';
import {
  loadAppIconPngBytes,
  loadBackupCarrierOverlayPngBytes,
  readBackupImageFile,
  writeBackupImageFile,
} from './data/backupMedia';

vi.mock('@/infra/app-data/appDataRepository', () => ({
  appDataRepository: { loadBackupSnapshot: vi.fn(), restoreBackupSnapshot: vi.fn() },
}));
vi.mock('@/infra/reminders/reminderService', () => ({ reminderService: { reconcile: vi.fn() } }));
vi.mock('./data/backupMedia', () => ({
  deleteTemporaryBackupFile: vi.fn(),
  loadAppIconPngBytes: vi.fn(),
  loadBackupCarrierOverlayPngBytes: vi.fn(),
  readBackupImageFile: vi.fn(),
  saveBackupImageToPhotoLibrary: vi.fn(),
  selectBackupImage: vi.fn(),
  writeBackupImageFile: vi.fn(),
}));
const PASSPHRASE = 'synthetic backup test passphrase';
const snapshot = createTestBackup();
const summary = createBackupSummary(snapshot, new Date('2026-09-03T12:30:00Z'));
const verified = { snapshot, summary };

beforeEach(() => {
  vi.mocked(appDataRepository.loadBackupSnapshot).mockResolvedValue(snapshot);
  vi.mocked(loadAppIconPngBytes).mockResolvedValue(
    new Uint8Array(readFileSync(resolve('mobile/assets/images/icon.png'))),
  );
  vi.mocked(loadBackupCarrierOverlayPngBytes).mockResolvedValue(
    new Uint8Array(readFileSync(resolve('mobile/assets/images/backup-carrier-overlay-ja.png'))),
  );
  vi.mocked(writeBackupImageFile).mockReturnValue('file:///test-backup.png');
});

describe('backup application flow', () => {
  it('validates passphrases before reading data or writing files', async () => {
    await expect(backupImageModule.generate('short', 'en')).rejects.toMatchObject({
      code: 'generation-failed',
    });
    expect(appDataRepository.loadBackupSnapshot).not.toHaveBeenCalled();
    expect(writeBackupImageFile).not.toHaveBeenCalled();
  });

  it('writes the generated image before clearing temporary buffers', async () => {
    const buffers: Uint8Array[] = [];
    vi.mocked(writeBackupImageFile).mockImplementation((bytes, fileName) => {
      expect([...bytes.slice(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
      buffers.push(bytes);
      expect(fileName).toMatch(/^weight-journal-backup-\d{8}-\d{6}\.png$/u);
      return 'file:///test-backup.png';
    });
    expect(await backupImageModule.generate(PASSPHRASE, 'ja')).toMatchObject({
      fileUri: 'file:///test-backup.png',
      summary: { recordCount: 2 },
    });
    expect(loadBackupCarrierOverlayPngBytes).toHaveBeenCalledWith('ja');
    expect(buffers[0].every((value) => value === 0)).toBe(true);
    const icon = await vi.mocked(loadAppIconPngBytes).mock.results[0].value;
    expect(icon.every((value: number) => value === 0)).toBe(true);
  });

  it('normalizes an export failure and clears allocated buffers', async () => {
    const icon = new Uint8Array([1, 2]);
    const overlay = new Uint8Array([3, 4]);
    vi.mocked(loadAppIconPngBytes).mockResolvedValue(icon);
    vi.mocked(loadBackupCarrierOverlayPngBytes).mockResolvedValue(overlay);
    await expect(backupImageModule.generate(PASSPHRASE, 'en')).rejects.toMatchObject({
      code: 'generation-failed',
    });
    expect([...icon, ...overlay]).toEqual([0, 0, 0, 0]);
    expect(writeBackupImageFile).not.toHaveBeenCalled();
  });

  it.each([true, false])('clears file bytes after verification, success=%s', async (success) => {
    const generatedImages: Uint8Array[] = [];
    vi.mocked(writeBackupImageFile).mockImplementation((bytes) => {
      generatedImages.push(bytes.slice());
      return 'file:///test-backup.png';
    });
    await backupImageModule.generate(PASSPHRASE, 'ja');
    const bytes = generatedImages[0];
    expect(bytes.some((value) => value !== 0)).toBe(true);
    vi.mocked(readBackupImageFile).mockResolvedValue(bytes);
    const result = backupImageModule.verify(
      'file:///test.png',
      success ? PASSPHRASE : 'incorrect synthetic passphrase',
    );
    if (success) expect((await result).summary.recordCount).toBe(2);
    else await expect(result).rejects.toMatchObject({ code: 'authentication-failed' });
    expect(bytes.every((value) => value === 0)).toBe(true);
  });

  it('commits the restored data before reconciling reminders', async () => {
    const saving = Promise.withResolvers<void>();
    vi.mocked(appDataRepository.restoreBackupSnapshot).mockReturnValue(saving.promise);
    const restoring = backupImageModule.restore(verified, 'ja');
    expect(reminderService.reconcile).not.toHaveBeenCalled();
    saving.resolve();
    expect(await restoring).toEqual({ reminderReconciliationFailed: false });
    expect(appDataRepository.restoreBackupSnapshot).toHaveBeenCalledWith(snapshot);
    expect(reminderService.reconcile).toHaveBeenCalledWith('ja');
  });

  it('does not reconcile or report success after a failed restore transaction', async () => {
    vi.mocked(appDataRepository.restoreBackupSnapshot).mockRejectedValue(
      new Error('Injected transaction failure'),
    );
    await expect(backupImageModule.restore(verified, 'en')).rejects.toMatchObject({
      code: 'restore-failed',
    });
    expect(reminderService.reconcile).not.toHaveBeenCalled();
  });

  it('reports a reminder warning without repeating or undoing a committed restore', async () => {
    vi.mocked(reminderService.reconcile).mockRejectedValue(new Error('Injected reminder failure'));
    expect(await backupImageModule.restore(verified, 'en')).toEqual({
      reminderReconciliationFailed: true,
    });
    expect(appDataRepository.restoreBackupSnapshot).toHaveBeenCalledOnce();
  });
});
