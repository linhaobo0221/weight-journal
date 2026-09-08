import {
  AESEncryptionKey,
  AESSealedData,
  aesDecryptAsync,
  aesEncryptAsync,
  CryptoDigestAlgorithm,
  digest,
  getRandomBytesAsync,
} from 'expo-crypto';
import {
  compressBackupData,
  decompressBackupData,
} from '@/features/settings/api/backupCompression';
import { throwIfBackupCancelled } from '@/features/settings/api/backupScheduling';
import {
  BackupError,
  backupEnvelopeOverheadBytes,
  backupPayloadLimitBytes,
} from '@/features/settings/model/backupData';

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
  payloadLengthBytes,
}: Readonly<{ salt: Uint8Array; payloadLengthBytes: number }>): Uint8Array {
  if (payloadLengthBytes <= 0 || payloadLengthBytes > backupPayloadLimitBytes) {
    throw new BackupError('capacity');
  }

  const header = new Uint8Array(headerLengthBytes);

  header.set([0x57, 0x4a, 0x42, 0x49, 3, 2, 1, 1]);
  header[12] = 1;
  header[14] = saltLengthBytes;
  header[15] = nonceLengthBytes;
  header[16] = tagLengthBytes;

  new DataView(header.buffer).setUint32(
    17,
    payloadLengthBytes + nonceLengthBytes + tagLengthBytes,
    false,
  );

  header.set(salt, 21);

  return header;
}

export function validateBackupEnvelope(envelope: Uint8Array): void {
  if (
    envelope.length <= backupEnvelopeOverheadBytes ||
    envelope.length > backupPayloadLimitBytes + backupEnvelopeOverheadBytes
  ) {
    throw new BackupError('prepare');
  }

  const version = envelope[4];
  const compression = envelope[7];

  if (!((version === 2 && compression === 0) || (version === 3 && compression === 1))) {
    throw new BackupError('prepare');
  }

  const view = new DataView(envelope.buffer, envelope.byteOffset, envelope.byteLength);

  const expected = [
    0x57,
    0x4a,
    0x42,
    0x49,
    version,
    2,
    1,
    compression,
    0,
    0,
    0,
    0,
    1,
    0,
    16,
    12,
    16,
  ];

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
  signal,
}: Readonly<{
  plaintext: Uint8Array;
  password: string;
  signal: AbortSignal;
}>): Promise<Uint8Array> {
  const payload = await compressBackupData({ plaintext, signal });
  let salt: Uint8Array | null = null;
  let keyBytes: Uint8Array | null = null;

  try {
    throwIfBackupCancelled(signal);
    salt = await getRandomBytesAsync(saltLengthBytes);
    keyBytes = await deriveBackupKey({ password, salt });

    const header = createBackupHeader({ salt, payloadLengthBytes: payload.length });
    const key = await AESEncryptionKey.import(keyBytes);

    throwIfBackupCancelled(signal);

    const sealed = await aesEncryptAsync(payload, key, {
      additionalData: header,

      nonce: { length: nonceLengthBytes },

      tagLength: tagLengthBytes,
    });

    const combined = await sealed.combined();

    throwIfBackupCancelled(signal);

    const envelope = new Uint8Array(header.length + combined.length);

    envelope.set(header);
    envelope.set(combined, header.length);
    validateBackupEnvelope(envelope);

    return envelope;
  } finally {
    payload.fill(0);
    keyBytes?.fill(0);
    salt?.fill(0);
  }
}

/** v2 原样解密，v3 认证后限量解压；生成自检与原图恢复共用此入口。 */
export async function decryptBackupData({
  envelope,
  password,
  signal,
}: Readonly<{
  envelope: Uint8Array;
  password: string;
  signal: AbortSignal;
}>): Promise<Uint8Array> {
  throwIfBackupCancelled(signal);
  validateBackupEnvelope(envelope);

  const header = envelope.subarray(0, headerLengthBytes);
  const keyBytes = await deriveBackupKey({ password, salt: header.subarray(21) });
  let payload: Uint8Array | null = null;

  try {
    const key = await AESEncryptionKey.import(keyBytes);

    const sealed = AESSealedData.fromCombined(envelope.subarray(headerLengthBytes), {
      ivLength: nonceLengthBytes,
      tagLength: tagLengthBytes,
    });

    throwIfBackupCancelled(signal);
    payload = await aesDecryptAsync(sealed, key, { additionalData: header, output: 'bytes' });
    throwIfBackupCancelled(signal);

    if (header[4] === 2) {
      // v2 直接把缓冲区交还调用方清理，不让 finally 清零仍待解析的旧备份。
      const plaintext = payload;

      payload = null;

      return plaintext;
    }

    return await decompressBackupData({ payload, signal });
  } finally {
    keyBytes.fill(0);
    payload?.fill(0);
  }
}
