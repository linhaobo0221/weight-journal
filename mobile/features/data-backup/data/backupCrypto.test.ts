import { hexToBytes } from '@noble/hashes/utils.js';
import { describe, expect, it } from 'vitest';

import {
  createBackupEncryptionContext,
  decryptBackupEnvelope,
  encryptBackupBytes,
} from './backupCrypto';

// Fixed obsolete envelope. Current builds deliberately reject its retired KDF identifier.
const RETIRED_KDF_ENVELOPE_HEX =
  '574a42490101010000004c000201100c10000000380102030405060708090a0b0c0d0e0f10a0a1a2a3a4a5a6a7a8a9aaabe635765420a54a82fcaeb14af94010f7790c939eee531ff54c53ce5ef98ef14162a68a29c8ba2e46e77d5563';

describe('backupCrypto format support', () => {
  it('authenticates the header as well as the encrypted data', async () => {
    const plaintext = new TextEncoder().encode('Synthetic envelope regression');
    const context = await createBackupEncryptionContext(plaintext.length);
    const envelope = await encryptBackupBytes(plaintext, 'synthetic test passphrase', context);
    try {
      expect(await decryptBackupEnvelope(envelope, 'synthetic test passphrase')).toEqual(plaintext);
      for (const offset of [21, 37, envelope.length - 1]) {
        const tampered = envelope.slice();
        tampered[offset] ^= 1;
        await expect(
          decryptBackupEnvelope(tampered, 'synthetic test passphrase'),
        ).rejects.toMatchObject({ code: 'authentication-failed' });
      }
      for (const offset of [0, 4, 5, 6, 7, 8, 12, 13, 14, 15, 16, 17]) {
        const tampered = envelope.slice();
        tampered[offset] ^= 0xff;
        await expect(
          decryptBackupEnvelope(tampered, 'synthetic test passphrase'),
        ).rejects.toMatchObject({ code: 'invalid-backup' });
      }
      await expect(
        decryptBackupEnvelope(
          envelope.subarray(0, envelope.length - 1),
          'synthetic test passphrase',
        ),
      ).rejects.toMatchObject({ code: 'invalid-backup' });
    } finally {
      plaintext.fill(0);
      context.header.fill(0);
      envelope.fill(0);
    }
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 500_000])(
    'rejects unsupported plaintext length %s before encryption',
    async (length) => {
      await expect(createBackupEncryptionContext(length)).rejects.toMatchObject({
        code: 'backup-too-large',
      });
    },
  );

  it('rejects a context created for a different plaintext length', async () => {
    const context = await createBackupEncryptionContext(1);
    try {
      await expect(
        encryptBackupBytes(new Uint8Array(2), 'synthetic test passphrase', context),
      ).rejects.toMatchObject({ code: 'generation-failed' });
    } finally {
      context.header.fill(0);
    }
  });

  it('rejects envelopes that use the retired KDF format', async () => {
    const envelope = hexToBytes(RETIRED_KDF_ENVELOPE_HEX);

    try {
      await expect(
        decryptBackupEnvelope(envelope, 'correct horse battery staple'),
      ).rejects.toMatchObject({ code: 'invalid-backup' });
    } finally {
      envelope.fill(0);
    }
  });
});
