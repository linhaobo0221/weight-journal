type NonceOption =
  | {
      bytes: Uint8Array;
    }
  | {
      length: number;
    };

type AesOptions = {
  additionalData?: Uint8Array;
  nonce?: NonceOption;
  tagLength?: number;
};

type SealedDataConfig = {
  ivLength: number;
  tagLength: number;
};

export enum CryptoDigestAlgorithm {
  SHA256 = 'SHA-256',
}

function copyToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return copy.buffer;
}

function copyBufferSourceToArrayBuffer(data: BufferSource): ArrayBuffer {
  if (data instanceof ArrayBuffer) {
    return data.slice(0);
  }

  const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  return copyToArrayBuffer(bytes);
}

function concatBytes(...parts: readonly Uint8Array[]): Uint8Array {
  const bytes = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;

  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.length;
  }

  return bytes;
}

export class AESEncryptionKey {
  readonly key: CryptoKey;

  private constructor(key: CryptoKey) {
    this.key = key;
  }

  static async import(bytes: Uint8Array): Promise<AESEncryptionKey> {
    const key = await globalThis.crypto.subtle.importKey(
      'raw',
      copyToArrayBuffer(bytes),
      'AES-GCM',
      false,
      ['decrypt', 'encrypt'],
    );
    return new AESEncryptionKey(key);
  }
}

export class AESSealedData {
  readonly config: SealedDataConfig;
  readonly value: Uint8Array;

  private constructor(value: Uint8Array, config: SealedDataConfig) {
    this.value = value.slice();
    this.config = config;
  }

  static fromCombined(value: Uint8Array, config: SealedDataConfig): AESSealedData {
    if (value.length <= config.ivLength + config.tagLength) {
      throw new Error('Invalid AES-GCM sealed data');
    }

    return new AESSealedData(value, config);
  }

  async combined(): Promise<Uint8Array> {
    return this.value.slice();
  }
}

function createIv(nonce: NonceOption | undefined): Uint8Array {
  if (nonce && 'bytes' in nonce) {
    return nonce.bytes.slice();
  }

  const length = nonce && 'length' in nonce ? nonce.length : 12;
  return globalThis.crypto.getRandomValues(new Uint8Array(length));
}

export async function aesEncryptAsync(
  plaintext: Uint8Array,
  key: AESEncryptionKey,
  options: AesOptions = {},
): Promise<AESSealedData> {
  const iv = createIv(options.nonce);
  const tagLength = options.tagLength ?? 16;
  const encrypted = await globalThis.crypto.subtle.encrypt(
    {
      additionalData: options.additionalData
        ? copyToArrayBuffer(options.additionalData)
        : undefined,
      iv: copyToArrayBuffer(iv),
      name: 'AES-GCM',
      tagLength: tagLength * 8,
    },
    key.key,
    copyToArrayBuffer(plaintext),
  );

  return AESSealedData.fromCombined(concatBytes(iv, new Uint8Array(encrypted)), {
    ivLength: iv.length,
    tagLength,
  });
}

export async function aesDecryptAsync(
  sealedData: AESSealedData,
  key: AESEncryptionKey,
  options: Pick<AesOptions, 'additionalData'> = {},
): Promise<Uint8Array> {
  const iv = sealedData.value.slice(0, sealedData.config.ivLength);
  const ciphertextWithTag = sealedData.value.slice(sealedData.config.ivLength);
  const plaintext = await globalThis.crypto.subtle.decrypt(
    {
      additionalData: options.additionalData
        ? copyToArrayBuffer(options.additionalData)
        : undefined,
      iv: copyToArrayBuffer(iv),
      name: 'AES-GCM',
      tagLength: sealedData.config.tagLength * 8,
    },
    key.key,
    copyToArrayBuffer(ciphertextWithTag),
  );

  return new Uint8Array(plaintext);
}

export function digest(algorithm: CryptoDigestAlgorithm, data: BufferSource): Promise<ArrayBuffer> {
  return globalThis.crypto.subtle.digest(algorithm, copyBufferSourceToArrayBuffer(data));
}

export async function getRandomBytesAsync(length: number): Promise<Uint8Array> {
  return globalThis.crypto.getRandomValues(new Uint8Array(length));
}
