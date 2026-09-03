import { getRandomBytesAsync } from 'expo-crypto';

import { BackupError } from './backupTypes';

const MAGIC_BYTES = new Uint8Array([0x57, 0x4a, 0x42, 0x49]); // WJBI
const FORMAT_VERSION = 1;
const KDF_SALTED_SHA256 = 2;
const CIPHER_AES_256_GCM = 1;
const RESERVED_BYTE = 0;
const FAST_KDF_MEMORY_KIB = 0;
const FAST_KDF_ITERATIONS = 1;
const FAST_KDF_PARALLELISM = 0;
const SALT_BYTES = 16;
export const NONCE_BYTES = 12;
export const TAG_BYTES = 16;
export const HEADER_BYTES = 37;
const MAX_SEALED_BYTES = 500_000;

export type BackupEncryptionContext = {
  envelopeLength: number;
  header: Uint8Array;
};

type ParsedHeader = {
  header: Uint8Array;
  salt: Uint8Array;
};

function createHeader(salt: Uint8Array, sealedLength: number): Uint8Array {
  if (salt.length !== SALT_BYTES || sealedLength <= NONCE_BYTES + TAG_BYTES) {
    throw new BackupError('generation-failed');
  }

  const header = new Uint8Array(HEADER_BYTES);
  const view = new DataView(header.buffer);
  header.set(MAGIC_BYTES, 0);
  header[4] = FORMAT_VERSION;
  header[5] = KDF_SALTED_SHA256;
  header[6] = CIPHER_AES_256_GCM;
  header[7] = RESERVED_BYTE;
  view.setUint32(8, FAST_KDF_MEMORY_KIB, false);
  header[12] = FAST_KDF_ITERATIONS;
  header[13] = FAST_KDF_PARALLELISM;
  header[14] = SALT_BYTES;
  header[15] = NONCE_BYTES;
  header[16] = TAG_BYTES;
  view.setUint32(17, sealedLength, false);
  header.set(salt, 21);
  return header;
}

export function parseBackupEnvelope(envelope: Uint8Array): ParsedHeader {
  if (envelope.length <= HEADER_BYTES || envelope.length > MAX_SEALED_BYTES + HEADER_BYTES) {
    throw new BackupError('invalid-backup');
  }

  const header = envelope.slice(0, HEADER_BYTES);
  const view = new DataView(header.buffer, header.byteOffset, header.byteLength);
  const hasExpectedMagic = MAGIC_BYTES.every((byte, index) => header[index] === byte);
  const hasExpectedKdf =
    header[5] === KDF_SALTED_SHA256 &&
    view.getUint32(8, false) === FAST_KDF_MEMORY_KIB &&
    header[12] === FAST_KDF_ITERATIONS &&
    header[13] === FAST_KDF_PARALLELISM;
  const sealedLength = view.getUint32(17, false);

  if (
    !hasExpectedMagic ||
    header[4] !== FORMAT_VERSION ||
    !hasExpectedKdf ||
    header[6] !== CIPHER_AES_256_GCM ||
    header[7] !== RESERVED_BYTE ||
    header[14] !== SALT_BYTES ||
    header[15] !== NONCE_BYTES ||
    header[16] !== TAG_BYTES ||
    sealedLength <= NONCE_BYTES + TAG_BYTES ||
    sealedLength > MAX_SEALED_BYTES ||
    envelope.length !== HEADER_BYTES + sealedLength
  ) {
    header.fill(0);
    throw new BackupError('invalid-backup');
  }

  return {
    header,
    salt: header.slice(21, 21 + SALT_BYTES),
  };
}

export async function createBackupEncryptionContext(
  plaintextLength: number,
): Promise<BackupEncryptionContext> {
  const sealedLength = NONCE_BYTES + plaintextLength + TAG_BYTES;

  if (
    !Number.isSafeInteger(plaintextLength) ||
    plaintextLength <= 0 ||
    sealedLength > MAX_SEALED_BYTES
  ) {
    throw new BackupError('backup-too-large');
  }

  const salt = await getRandomBytesAsync(SALT_BYTES);

  try {
    const header = createHeader(salt, sealedLength);
    return { envelopeLength: header.length + sealedLength, header };
  } finally {
    salt.fill(0);
  }
}

export function validateBackupEncryptionContext(
  context: BackupEncryptionContext,
  plaintextLength: number,
): number {
  const validationEnvelope = new Uint8Array(context.envelopeLength);
  validationEnvelope.set(context.header);
  const parsed = parseBackupEnvelope(validationEnvelope);
  validationEnvelope.fill(0);
  parsed.header.fill(0);
  parsed.salt.fill(0);

  const expectedSealedLength = context.envelopeLength - context.header.length;
  const headerView = new DataView(
    context.header.buffer,
    context.header.byteOffset,
    context.header.byteLength,
  );

  if (
    context.header.length !== HEADER_BYTES ||
    headerView.getUint32(17, false) !== expectedSealedLength ||
    expectedSealedLength !== NONCE_BYTES + plaintextLength + TAG_BYTES
  ) {
    throw new BackupError('generation-failed');
  }

  return expectedSealedLength;
}
