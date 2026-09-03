import { concatBytes } from '@noble/hashes/utils.js';
import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';

import {
  type BackupEncryptionContext,
  HEADER_BYTES,
  NONCE_BYTES,
  parseBackupEnvelope,
  TAG_BYTES,
  validateBackupEncryptionContext,
} from './backupEnvelope';
import { deriveBackupKey } from './backupKeyDerivation';
import { BackupError } from './backupTypes';

export { createBackupEncryptionContext } from './backupEnvelope';

async function importAesKey(keyBytes: Uint8Array): Promise<AESEncryptionKey> {
  return (await AESEncryptionKey.import(keyBytes)) as AESEncryptionKey;
}

export async function encryptBackupBytes(
  plaintext: Uint8Array,
  passphrase: string,
  context: BackupEncryptionContext,
): Promise<Uint8Array> {
  const expectedSealedLength = validateBackupEncryptionContext(context, plaintext.length);

  const salt = context.header.slice(21);
  let derivedKey: Uint8Array | null = null;

  try {
    derivedKey = await deriveBackupKey(passphrase, salt);
    const encryptionKey = await importAesKey(derivedKey);
    const sealedData = await aesEncryptAsync(plaintext, encryptionKey, {
      additionalData: context.header,
      nonce: { length: NONCE_BYTES },
      tagLength: TAG_BYTES,
    });
    const combined = await sealedData.combined();

    if (combined.length !== expectedSealedLength) {
      combined.fill(0);
      throw new BackupError('generation-failed');
    }

    return concatBytes(context.header, combined);
  } catch (error: unknown) {
    if (error instanceof BackupError) {
      throw error;
    }

    throw new BackupError('generation-failed', { cause: error });
  } finally {
    salt.fill(0);
    derivedKey?.fill(0);
  }
}

export async function decryptBackupEnvelope(
  envelope: Uint8Array,
  passphrase: string,
): Promise<Uint8Array> {
  const parsed = parseBackupEnvelope(envelope);
  const combined = envelope.slice(HEADER_BYTES);
  let derivedKey: Uint8Array | null = null;

  try {
    derivedKey = await deriveBackupKey(passphrase, parsed.salt);
    const encryptionKey = await importAesKey(derivedKey);
    const sealedData = AESSealedData.fromCombined(combined, {
      ivLength: NONCE_BYTES,
      tagLength: TAG_BYTES,
    });

    return await aesDecryptAsync(sealedData, encryptionKey, {
      additionalData: parsed.header,
      output: 'bytes',
    });
  } catch (error: unknown) {
    throw new BackupError('authentication-failed', { cause: error });
  } finally {
    parsed.header.fill(0);
    parsed.salt.fill(0);
    combined.fill(0);
    derivedKey?.fill(0);
  }
}
