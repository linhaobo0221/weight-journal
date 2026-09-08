import {
  AESEncryptionKey,
  AESSealedData,
  aesDecryptAsync,
  aesEncryptAsync,
  CryptoDigestAlgorithm,
  digest,
  getRandomBytesAsync,
} from 'expo-crypto';
import { BackupError, backupPlaintextLimitBytes } from '@/features/settings/model/backupData';

const headerLengthBytes = 37;

const nonceLengthBytes = 12;

const tagLengthBytes = 16;

const saltLengthBytes = 16;

const domain = 'weight-journal-backup-key-v1\0';

/** 与旧版相同的快速派生；随机盐和认证标签仍每次独立生成。 */
async function deriveBackupKey({
  password,
  salt,
}: Readonly<{ password: string; salt: Uint8Array }>): Promise<Uint8Array> {
  const encodedDomain = new TextEncoder().encode(domain);
  const encodedPassword = new TextEncoder().encode(password);
  const input = new Uint8Array(encodedDomain.length + salt.length + encodedPassword.length);

  try {
    input.set(encodedDomain);
    input.set(salt, encodedDomain.length);
    input.set(encodedPassword, encodedDomain.length + salt.length);

    return new Uint8Array(await digest(CryptoDigestAlgorithm.SHA256, input));
  } finally {
    input.fill(0);
    encodedPassword.fill(0);
  }
}

function createBackupHeader({
  salt,
  plaintextLengthBytes,
}: Readonly<{ salt: Uint8Array; plaintextLengthBytes: number }>): Uint8Array {
  if (plaintextLengthBytes <= 0 || plaintextLengthBytes > backupPlaintextLimitBytes) {
    throw new BackupError('capacity');
  }

  const header = new Uint8Array(headerLengthBytes);

  header.set([0x57, 0x4a, 0x42, 0x49, 2, 2, 1, 0]);
  header[12] = 1;
  header[14] = saltLengthBytes;
  header[15] = nonceLengthBytes;
  header[16] = tagLengthBytes;

  new DataView(header.buffer).setUint32(
    17,
    plaintextLengthBytes + nonceLengthBytes + tagLengthBytes,
    false,
  );

  header.set(salt, 21);

  return header;
}

export function validateBackupEnvelope(envelope: Uint8Array): void {
  if (
    envelope.length <= headerLengthBytes + nonceLengthBytes + tagLengthBytes ||
    envelope.length >
      backupPlaintextLimitBytes + headerLengthBytes + nonceLengthBytes + tagLengthBytes
  ) {
    throw new BackupError('prepare');
  }

  const view = new DataView(envelope.buffer, envelope.byteOffset, envelope.byteLength);
  const expected = [0x57, 0x4a, 0x42, 0x49, 2, 2, 1, 0, 0, 0, 0, 0, 1, 0, 16, 12, 16];

  if (
    !expected.every((value, index) => envelope[index] === value) ||
    view.getUint32(17, false) !== envelope.length - headerLengthBytes
  ) {
    throw new BackupError('prepare');
  }
}

export async function encryptBackupData({
  plaintext,
  password,
}: Readonly<{ plaintext: Uint8Array; password: string }>): Promise<Uint8Array> {
  const salt = await getRandomBytesAsync(saltLengthBytes);
  const header = createBackupHeader({ salt, plaintextLengthBytes: plaintext.length });
  const keyBytes = await deriveBackupKey({ password, salt });

  try {
    const key = await AESEncryptionKey.import(keyBytes);

    const sealed = await aesEncryptAsync(plaintext, key, {
      additionalData: header,

      nonce: { length: nonceLengthBytes },

      tagLength: tagLengthBytes,
    });

    const combined = await sealed.combined();
    const envelope = new Uint8Array(header.length + combined.length);

    envelope.set(header);
    envelope.set(combined, header.length);
    validateBackupEnvelope(envelope);

    return envelope;
  } finally {
    keyBytes.fill(0);
    salt.fill(0);
  }
}

/** 可供后续原图恢复使用；错误口令或任一密文字节变化均不能返回明文。 */
export async function decryptBackupData({
  envelope,
  password,
}: Readonly<{ envelope: Uint8Array; password: string }>): Promise<Uint8Array> {
  validateBackupEnvelope(envelope);

  const header = envelope.subarray(0, headerLengthBytes);
  const keyBytes = await deriveBackupKey({ password, salt: header.subarray(21) });

  try {
    const key = await AESEncryptionKey.import(keyBytes);

    const sealed = AESSealedData.fromCombined(envelope.subarray(headerLengthBytes), {
      ivLength: nonceLengthBytes,
      tagLength: tagLengthBytes,
    });

    return await aesDecryptAsync(sealed, key, { additionalData: header, output: 'bytes' });
  } finally {
    keyBytes.fill(0);
  }
}
