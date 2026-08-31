import { hexToBytes } from '@noble/hashes/utils.js';
import { describe, expect, it } from 'vitest';

import { decryptBackupEnvelope } from './backupCrypto';

// Fixed obsolete envelope. Current builds deliberately reject its retired KDF identifier.
const RETIRED_KDF_ENVELOPE_HEX =
  '574a42490101010000004c000201100c10000000380102030405060708090a0b0c0d0e0f10a0a1a2a3a4a5a6a7a8a9aaabe635765420a54a82fcaeb14af94010f7790c939eee531ff54c53ce5ef98ef14162a68a29c8ba2e46e77d5563';

describe('backupCrypto format support', () => {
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
