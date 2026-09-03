/// <reference types="node" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { decode, encode } from 'fast-png';
import { describe, expect, it } from 'vitest';

import { calculateEstimatedBmi } from '@/shared/utils/calculateEstimatedBmi';
import { createTestBackup } from '@/test/fixtures/appData';
import baseline from '@/test/fixtures/backups/before-refactor-v2.json';

import { encryptedBackupImageModule } from './encryptedBackupImageModule';

const PASSPHRASE = 'synthetic backup compatibility fixture';
const pngPath = resolve('mobile/test/fixtures/backups/before-refactor-v2.png');

function readFixture(): Uint8Array {
  return new Uint8Array(readFileSync(pngPath));
}

describe('pre-refactor encrypted PNG compatibility', () => {
  it('restores the immutable pre-refactor file, including distinct historical height snapshots', async () => {
    const png = readFixture();
    expect(createHash('sha256').update(png).digest('hex')).toBe(baseline.pngSha256);
    const restored = await encryptedBackupImageModule.decrypt(png, PASSPHRASE);
    const expected = createTestBackup();
    expect(restored.snapshot.settings).toEqual(expected.settings);
    expect(restored.snapshot.weightRecords).toEqual([...expected.weightRecords].reverse());
    expect(restored.summary).toEqual({
      endDateKey: '2026-09-03',
      exportedAt: new Date(baseline.exportedAt),
      recordCount: 2,
      startDateKey: '2026-09-03',
      targetWeight: '58.0',
      weightUnit: 'lb',
    });
    expect(restored.snapshot.weightRecords.map(calculateEstimatedBmi)).toEqual(['21.6', null]);
  });

  it('keeps the rendered carrier identical independently of random salt, nonce and payload bits', async () => {
    const { pngBytes } = await encryptedBackupImageModule.encrypt(
      createTestBackup(),
      PASSPHRASE,
      new Uint8Array(readFileSync(resolve('mobile/assets/images/icon.png'))),
      new Uint8Array(readFileSync(resolve('mobile/assets/images/backup-carrier-overlay-ja.png'))),
      // The fixture was rendered at this device-local time in Asia/Tokyo.
      new Date(2026, 8, 3, 21, 30),
    );
    const decoded = decode(pngBytes);
    expect([decoded.width, decoded.height, decoded.depth, decoded.channels]).toEqual([
      1024, 1365, 8, 4,
    ]);
    const pixels = new Uint8Array(decoded.data);
    for (let index = 0; index < pixels.length; index += 1) {
      if (index % 4 !== 3) pixels[index] &= 0xfe;
    }
    expect(createHash('sha256').update(pixels).digest('hex')).toBe(baseline.visiblePixelsSha256);
  });

  it('allows lossless PNG re-encoding but rejects visible edits to the old file', async () => {
    const decoded = decode(readFixture());
    const reencoded = encode(decoded, { zlib: { level: 9 } });
    expect(
      (await encryptedBackupImageModule.decrypt(reencoded, PASSPHRASE)).summary.recordCount,
    ).toBe(2);
    decoded.data[decoded.data.length - 4] ^= 2;
    await expect(
      encryptedBackupImageModule.decrypt(encode(decoded), PASSPHRASE),
    ).rejects.toMatchObject({ code: 'authentication-failed' });
  });

  it('rejects an incorrect passphrase for the captured file', async () => {
    await expect(
      encryptedBackupImageModule.decrypt(readFixture(), 'incorrect fixture passphrase'),
    ).rejects.toMatchObject({ code: 'authentication-failed' });
  });
});
