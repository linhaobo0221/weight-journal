import { bytesToHex } from '@noble/hashes/utils.js';
import { CryptoDigestAlgorithm, digest } from 'expo-crypto';

import { BackupError } from './backupTypes';
import {
  BACKUP_CARRIER_HEIGHT,
  BACKUP_CARRIER_WIDTH,
  CARRIER_CHANNELS as CHANNELS,
  MAX_CARRIER_ENVELOPE_BYTES as MAX_ENVELOPE_BYTES,
} from './carrier/carrierFormat';
import { CarrierPayload } from './carrier/carrierPayload';
import { decodePng, encodePng, hasPngSignature } from './reactNativePngCodec';

export { BACKUP_CARRIER_HEIGHT, BACKUP_CARRIER_WIDTH } from './carrier/carrierFormat';
export { createCarrierPixels } from './carrier/renderBackupImage';

const PNG_ZLIB_LEVEL = 1;

function hasExpectedCarrierHeader(pngBytes: Uint8Array): boolean {
  const PNG_HEADER_BYTES = 33;

  if (pngBytes.byteLength < PNG_HEADER_BYTES) {
    return false;
  }

  const view = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);

  return (
    view.getUint32(8, false) === 13 &&
    pngBytes[12] === 0x49 &&
    pngBytes[13] === 0x48 &&
    pngBytes[14] === 0x44 &&
    pngBytes[15] === 0x52 &&
    view.getUint32(16, false) === BACKUP_CARRIER_WIDTH &&
    view.getUint32(20, false) === BACKUP_CARRIER_HEIGHT &&
    pngBytes[24] === 8 &&
    pngBytes[25] === 6 &&
    pngBytes[26] === 0 &&
    pngBytes[27] === 0 &&
    pngBytes[28] === 0
  );
}

/** Hashes a masked copy. Reading integrity never alters the original pixels. */
export async function getCarrierDigest(
  pixels: Uint8Array,
  envelopeByteLength: number,
): Promise<string> {
  const digestInput = new Uint8Array(8 + pixels.length);
  const dimensionView = new DataView(digestInput.buffer, digestInput.byteOffset, 8);
  dimensionView.setUint32(0, BACKUP_CARRIER_WIDTH, false);
  dimensionView.setUint32(4, BACKUP_CARRIER_HEIGHT, false);
  digestInput.set(pixels, 8);
  let digestBytes: Uint8Array | null = null;

  try {
    new CarrierPayload(digestInput.subarray(8)).maskEmbeddingBits(envelopeByteLength);
    digestBytes = new Uint8Array(await digest(CryptoDigestAlgorithm.SHA256, digestInput));
    return bytesToHex(digestBytes);
  } finally {
    digestInput.fill(0);
    digestBytes?.fill(0);
  }
}

export function encodeBackupCarrier(pixels: Uint8Array, envelope: Uint8Array): Uint8Array {
  if (
    pixels.length !== BACKUP_CARRIER_WIDTH * BACKUP_CARRIER_HEIGHT * CHANNELS ||
    envelope.length <= 0 ||
    envelope.length > MAX_ENVELOPE_BYTES ||
    envelope.length > new CarrierPayload(pixels).capacity
  ) {
    throw new BackupError('backup-too-large');
  }

  new CarrierPayload(pixels).embed(envelope);

  try {
    return encodePng(
      {
        channels: CHANNELS,
        data: pixels,
        depth: 8,
        height: BACKUP_CARRIER_HEIGHT,
        width: BACKUP_CARRIER_WIDTH,
      },
      // The carrier is bounded to 1024 x 1365 and remains well below the media size limit.
      // Favor lower mobile JS-thread encode latency over level-6's marginal size reduction.
      { zlib: { level: PNG_ZLIB_LEVEL } },
    );
  } catch (error: unknown) {
    throw new BackupError('generation-failed', { cause: error });
  }
}

export function decodeBackupCarrier(pngBytes: Uint8Array): {
  envelope: Uint8Array;
  pixels: Uint8Array;
} {
  if (!hasPngSignature(pngBytes)) {
    throw new BackupError('invalid-backup');
  }

  // Reject unexpected dimensions and formats before inflating untrusted PNG data.
  if (!hasExpectedCarrierHeader(pngBytes)) {
    throw new BackupError('invalid-backup');
  }

  let decoded: ReturnType<typeof decodePng>;

  try {
    decoded = decodePng(pngBytes, { checkCrc: true });
  } catch (error: unknown) {
    throw new BackupError('invalid-backup', { cause: error });
  }

  if (
    decoded.width !== BACKUP_CARRIER_WIDTH ||
    decoded.height !== BACKUP_CARRIER_HEIGHT ||
    decoded.depth !== 8 ||
    decoded.channels !== CHANNELS ||
    !(decoded.data instanceof Uint8Array || decoded.data instanceof Uint8ClampedArray)
  ) {
    throw new BackupError('invalid-backup');
  }

  const pixels = new Uint8Array(decoded.data);
  let envelope: Uint8Array;
  try {
    envelope = new CarrierPayload(pixels).extract();
  } catch (error: unknown) {
    pixels.fill(0);
    throw error;
  }

  return { envelope, pixels };
}
