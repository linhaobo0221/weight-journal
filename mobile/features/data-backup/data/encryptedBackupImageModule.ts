import { hexToBytes } from '@noble/hashes/utils.js';

import type { AppBackupSnapshot } from '@/infra/app-data/appDataTypes';

import {
  createCarrierPixels,
  decodeBackupCarrier,
  encodeBackupCarrier,
  getCarrierDigest,
} from './backupCarrier';
import {
  createBackupEncryptionContext,
  decryptBackupEnvelope,
  encryptBackupBytes,
} from './backupCrypto';
import {
  createBackupDocument,
  createBackupSummary,
  EMPTY_CARRIER_DIGEST,
  parseBackupDocument,
} from './backupDocument';
import { BackupError, type BackupSummary, type VerifiedBackupImage } from './backupTypes';

export type EncodedBackupImage = {
  pngBytes: Uint8Array;
  summary: BackupSummary;
};

function constantTimeEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let difference = 0;

  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }

  return difference === 0;
}

async function encrypt(
  snapshot: AppBackupSnapshot,
  passphrase: string,
  iconPngBytes: Uint8Array,
  textOverlayPngBytes: Uint8Array,
  exportedAt = new Date(),
): Promise<EncodedBackupImage> {
  const placeholderDocument = createBackupDocument(snapshot, exportedAt, EMPTY_CARRIER_DIGEST);
  let encryptionContext: Awaited<ReturnType<typeof createBackupEncryptionContext>> | null = null;
  let carrierPixels: Uint8Array | null = null;
  let documentBytes: Uint8Array | null = null;
  let envelope: Uint8Array | null = null;

  try {
    encryptionContext = await createBackupEncryptionContext(placeholderDocument.length);
    carrierPixels = createCarrierPixels(iconPngBytes, textOverlayPngBytes, exportedAt);
    const carrierDigest = await getCarrierDigest(carrierPixels, encryptionContext.envelopeLength);
    documentBytes = createBackupDocument(snapshot, exportedAt, carrierDigest);

    if (documentBytes.length !== placeholderDocument.length) {
      throw new BackupError('generation-failed');
    }

    envelope = await encryptBackupBytes(documentBytes, passphrase, encryptionContext);
    const pngBytes = encodeBackupCarrier(carrierPixels, envelope);

    return {
      pngBytes,
      summary: createBackupSummary(snapshot, exportedAt),
    };
  } finally {
    placeholderDocument.fill(0);
    documentBytes?.fill(0);
    envelope?.fill(0);
    carrierPixels?.fill(0);
    encryptionContext?.header.fill(0);
  }
}

async function decrypt(pngBytes: Uint8Array, passphrase: string): Promise<VerifiedBackupImage> {
  const { envelope, pixels } = decodeBackupCarrier(pngBytes);
  let plaintext: Uint8Array | null = null;

  try {
    plaintext = await decryptBackupEnvelope(envelope, passphrase);
    const parsedDocument = parseBackupDocument(plaintext);
    const actualDigest = hexToBytes(await getCarrierDigest(pixels, envelope.length));
    const expectedDigest = hexToBytes(parsedDocument.carrierDigest);

    try {
      if (!constantTimeEqual(actualDigest, expectedDigest)) {
        throw new BackupError('authentication-failed');
      }
    } finally {
      actualDigest.fill(0);
      expectedDigest.fill(0);
    }

    return {
      snapshot: parsedDocument.snapshot,
      summary: parsedDocument.summary,
    };
  } finally {
    envelope.fill(0);
    pixels.fill(0);
    plaintext?.fill(0);
  }
}

/** Public crypto/PNG boundary. Consumers cannot call its implementation helpers directly. */
export const encryptedBackupImageModule = Object.freeze({ decrypt, encrypt });
