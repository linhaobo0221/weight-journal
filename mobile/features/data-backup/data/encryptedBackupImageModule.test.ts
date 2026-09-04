import { decode, encode } from 'fast-png';
import { beforeAll, describe, expect, it } from 'vitest';

import type { AppBackupSnapshot } from '@/infra/app-data/appDataTypes';

import { encryptedBackupImageModule } from './encryptedBackupImageModule';

const PASSPHRASE = 'correct horse battery staple';
const EXPORTED_AT = new Date('2026-08-31T06:30:00.000Z');
const LENGTH_PREFIX_BYTES = 4;
const ENVELOPE_HEADER_BYTES = 37;
const ENVELOPE_KDF_OFFSET = 5;
const KDF_SALTED_SHA256 = 2;
const AES_GCM_NONCE_BYTES = 12;
const RGBA_CHANNELS = 4;
const EMBEDDED_CHANNELS_PER_PIXEL = 3;
const CARRIER_WIDTH = 1024;
const CARRIER_HEIGHT = 1365;

const snapshot: AppBackupSnapshot = {
  settings: {
    heightCm: '170.0',
    languagePreference: 'ja',
    eveningReminderEnabled: true,
    eveningReminderTime: '21:30',
    morningReminderEnabled: false,
    morningReminderTime: '07:00',
    onboardingCompleted: true,
    targetWeight: '58.0',
    weightUnit: 'kg',
  },
  weightRecords: [
    {
      createdAt: new Date('2026-08-30T00:00:00.000Z'),
      dateKey: '2026-08-30',
      heightCmSnapshot: null,
      period: 'morning',
      recordedAt: new Date('2026-08-30T00:15:00.000Z'),
      weight: '63.4',
    },
    {
      createdAt: new Date('2026-08-31T11:20:00.000Z'),
      dateKey: '2026-08-31',
      heightCmSnapshot: '168.0',
      period: 'evening',
      recordedAt: new Date('2026-08-31T11:20:00.000Z'),
      weight: '63.1',
    },
  ],
};

function createIconPng(): Uint8Array {
  return encode({
    channels: 4,
    data: new Uint8Array([
      95, 125, 111, 255, 242, 140, 58, 255, 242, 140, 58, 255, 95, 125, 111, 255,
    ]),
    depth: 8,
    height: 2,
    width: 2,
  });
}

function createTextOverlayPng(): Uint8Array {
  const data = new Uint8Array(CARRIER_WIDTH * CARRIER_HEIGHT * RGBA_CHANNELS);
  const markerOffset = (448 * CARRIER_WIDTH + CARRIER_WIDTH / 2) * RGBA_CHANNELS;
  data.set([95, 125, 111, 255], markerOffset);

  return encode({
    channels: RGBA_CHANNELS,
    data,
    depth: 8,
    height: CARRIER_HEIGHT,
    width: CARRIER_WIDTH,
  });
}

function getCarrierOffset(slotIndex: number): number {
  const pixelIndex = Math.floor(slotIndex / EMBEDDED_CHANNELS_PER_PIXEL);
  const channelIndex = slotIndex % EMBEDDED_CHANNELS_PER_PIXEL;
  return pixelIndex * RGBA_CHANNELS + channelIndex;
}

function readEmbeddedByte(pngBytes: Uint8Array, byteOffset: number): number {
  const decoded = decode(pngBytes, { checkCrc: true });

  if (
    decoded.channels !== RGBA_CHANNELS ||
    decoded.depth !== 8 ||
    !(decoded.data instanceof Uint8Array || decoded.data instanceof Uint8ClampedArray)
  ) {
    throw new Error('Unexpected test PNG format');
  }

  const pixels = new Uint8Array(decoded.data);
  let value = 0;

  for (let bitIndex = 0; bitIndex < 8; bitIndex += 1) {
    const carrierOffset = getCarrierOffset(byteOffset * 8 + bitIndex);
    value |= (pixels[carrierOffset] & 1) << (7 - bitIndex);
  }

  return value;
}

function mutatePng(pngBytes: Uint8Array, mutatePixels: (pixels: Uint8Array) => void): Uint8Array {
  const decoded = decode(pngBytes, { checkCrc: true });

  if (
    decoded.channels !== RGBA_CHANNELS ||
    decoded.depth !== 8 ||
    !(decoded.data instanceof Uint8Array || decoded.data instanceof Uint8ClampedArray)
  ) {
    throw new Error('Unexpected test PNG format');
  }

  const pixels = new Uint8Array(decoded.data);
  mutatePixels(pixels);

  return encode({
    channels: 4,
    data: pixels,
    depth: 8,
    height: decoded.height,
    width: decoded.width,
  });
}

function mutateCiphertextBit(pngBytes: Uint8Array): Uint8Array {
  return mutatePng(pngBytes, (pixels) => {
    const firstCiphertextByte = LENGTH_PREFIX_BYTES + ENVELOPE_HEADER_BYTES + AES_GCM_NONCE_BYTES;
    const slotIndex = firstCiphertextByte * 8;
    pixels[getCarrierOffset(slotIndex)] ^= 1;
  });
}

function mutatePixelOutsidePayload(pngBytes: Uint8Array): Uint8Array {
  return mutatePng(pngBytes, (pixels) => {
    const lastPixelRedOffset = pixels.length - RGBA_CHANNELS;
    const original = pixels[lastPixelRedOffset];
    pixels[lastPixelRedOffset] = original <= 253 ? original + 2 : original - 2;
  });
}

describe.sequential('encryptedBackupImageModule', () => {
  let encryptedPng: Uint8Array;

  beforeAll(async () => {
    const encoded = await encryptedBackupImageModule.encrypt(
      snapshot,
      PASSPHRASE,
      createIconPng(),
      createTextOverlayPng(),
      EXPORTED_AT,
    );
    encryptedPng = encoded.pngBytes;
  });

  it('exposes only the encrypted PNG encrypt and decrypt methods', () => {
    expect(Object.keys(encryptedBackupImageModule).sort()).toEqual(['decrypt', 'encrypt']);
    expect(Object.isFrozen(encryptedBackupImageModule)).toBe(true);
  });

  it('uses the fast salted SHA-256 KDF for newly generated backups', () => {
    expect(readEmbeddedByte(encryptedPng, LENGTH_PREFIX_BYTES + ENVELOPE_KDF_OFFSET)).toBe(
      KDF_SALTED_SHA256,
    );
  });

  it('rejects a text overlay that does not match the fixed carrier dimensions', async () => {
    await expect(
      encryptedBackupImageModule.encrypt(
        snapshot,
        PASSPHRASE,
        createIconPng(),
        createIconPng(),
        EXPORTED_AT,
      ),
    ).rejects.toMatchObject({ code: 'generation-failed' });
  });

  it('encrypts and decrypts a complete logical snapshot', async () => {
    const restored = await encryptedBackupImageModule.decrypt(encryptedPng, PASSPHRASE);

    expect(restored.snapshot).toEqual(snapshot);
    expect(restored.summary).toEqual({
      endDateKey: '2026-08-31',
      exportedAt: EXPORTED_AT,
      recordCount: 2,
      startDateKey: '2026-08-30',
      targetWeight: '58.0',
      weightUnit: 'kg',
    });
  });

  it('rejects the wrong passphrase without exposing a finer authentication reason', async () => {
    await expect(
      encryptedBackupImageModule.decrypt(encryptedPng, 'this is the wrong passphrase'),
    ).rejects.toMatchObject({ code: 'authentication-failed' });
  });

  it('rejects a ciphertext bit flip through AES-GCM authentication', async () => {
    const tamperedPng = mutateCiphertextBit(encryptedPng);

    await expect(encryptedBackupImageModule.decrypt(tamperedPng, PASSPHRASE)).rejects.toMatchObject(
      { code: 'authentication-failed' },
    );
  });

  it('rejects a pixel mutation outside the embedded payload through carrier integrity', async () => {
    const tamperedPng = mutatePixelOutsidePayload(encryptedPng);

    await expect(encryptedBackupImageModule.decrypt(tamperedPng, PASSPHRASE)).rejects.toMatchObject(
      { code: 'authentication-failed' },
    );
  });

  it('rejects an unrelated PNG before attempting decryption', async () => {
    await expect(
      encryptedBackupImageModule.decrypt(createIconPng(), PASSPHRASE),
    ).rejects.toMatchObject({ code: 'invalid-backup' });
  });
});
