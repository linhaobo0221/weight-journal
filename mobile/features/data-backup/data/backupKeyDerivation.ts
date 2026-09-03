import { concatBytes, utf8ToBytes } from '@noble/hashes/utils.js';
import { CryptoDigestAlgorithm, digest } from 'expo-crypto';

import { BackupError } from './backupTypes';

const FAST_KDF_CONTEXT = 'weight-journal-backup-key-v1\0';
const DERIVED_KEY_BYTES = 32;

export async function deriveBackupKey(passphrase: string, salt: Uint8Array): Promise<Uint8Array> {
  const contextBytes = utf8ToBytes(FAST_KDF_CONTEXT);
  const passphraseBytes = utf8ToBytes(passphrase);
  const input = concatBytes(contextBytes, salt, passphraseBytes);

  try {
    const keyBytes = new Uint8Array(await digest(CryptoDigestAlgorithm.SHA256, input));

    if (keyBytes.length !== DERIVED_KEY_BYTES) {
      keyBytes.fill(0);
      throw new BackupError('generation-failed');
    }

    return keyBytes;
  } finally {
    contextBytes.fill(0);
    passphraseBytes.fill(0);
    input.fill(0);
  }
}
