import { bytesToHex } from '@noble/hashes/utils.js';
import { CryptoDigestAlgorithm, digest } from 'expo-crypto';

import { BackupError } from './backupTypes';
import { decodePng, encodePng, hasPngSignature } from './reactNativePngCodec';

export const BACKUP_CARRIER_WIDTH = 1024;
export const BACKUP_CARRIER_HEIGHT = 1365;

const LENGTH_PREFIX_BYTES = 4;
const CHANNELS = 4;
const EMBEDDED_CHANNELS_PER_PIXEL = 3;
const MAX_ENVELOPE_BYTES = 500_000;
const PNG_ZLIB_LEVEL = 1;

type RgbColor = readonly [number, number, number];

const COLORS = {
  action: [242, 140, 58] as RgbColor,
  background: [250, 250, 247] as RgbColor,
  brand: [95, 125, 111] as RgbColor,
  brandSubtle: [232, 240, 236] as RgbColor,
  surface: [255, 255, 255] as RgbColor,
  text: [26, 26, 26] as RgbColor,
  textSecondary: [115, 106, 97] as RgbColor,
};

const GLYPHS: Readonly<Record<string, readonly string[]>> = {
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
};

function setPixel(
  pixels: Uint8Array,
  width: number,
  x: number,
  y: number,
  color: RgbColor,
  alpha = 255,
): void {
  if (x < 0 || x >= width || y < 0 || y >= BACKUP_CARRIER_HEIGHT) {
    return;
  }

  const offset = (y * width + x) * CHANNELS;

  if (alpha === 255) {
    pixels[offset] = color[0];
    pixels[offset + 1] = color[1];
    pixels[offset + 2] = color[2];
    pixels[offset + 3] = 255;
    return;
  }

  const sourceAlpha = alpha / 255;
  pixels[offset] = Math.round(color[0] * sourceAlpha + pixels[offset] * (1 - sourceAlpha));
  pixels[offset + 1] = Math.round(color[1] * sourceAlpha + pixels[offset + 1] * (1 - sourceAlpha));
  pixels[offset + 2] = Math.round(color[2] * sourceAlpha + pixels[offset + 2] * (1 - sourceAlpha));
  pixels[offset + 3] = 255;
}

function fill(pixels: Uint8Array, color: RgbColor): void {
  for (let offset = 0; offset < pixels.length; offset += CHANNELS) {
    pixels[offset] = color[0];
    pixels[offset + 1] = color[1];
    pixels[offset + 2] = color[2];
    pixels[offset + 3] = 255;
  }
}

function fillRoundedRectangle(
  pixels: Uint8Array,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: RgbColor,
): void {
  const right = x + width;
  const bottom = y + height;
  const radiusSquared = radius * radius;

  for (let currentY = y; currentY < bottom; currentY += 1) {
    for (let currentX = x; currentX < right; currentX += 1) {
      const nearestX = Math.max(x + radius, Math.min(currentX, right - radius - 1));
      const nearestY = Math.max(y + radius, Math.min(currentY, bottom - radius - 1));
      const deltaX = currentX - nearestX;
      const deltaY = currentY - nearestY;

      if (deltaX * deltaX + deltaY * deltaY <= radiusSquared) {
        setPixel(pixels, BACKUP_CARRIER_WIDTH, currentX, currentY, color);
      }
    }
  }
}

function getSourcePixel(
  source: Uint8Array,
  sourceChannels: number,
  sourceWidth: number,
  x: number,
  y: number,
): readonly [number, number, number, number] {
  const offset = (y * sourceWidth + x) * sourceChannels;

  if (sourceChannels === 4) {
    return [source[offset], source[offset + 1], source[offset + 2], source[offset + 3]];
  }

  if (sourceChannels === 3) {
    return [source[offset], source[offset + 1], source[offset + 2], 255];
  }

  throw new BackupError('generation-failed');
}

type RenderablePng = {
  channels: number;
  data: Uint8Array;
  height: number;
  width: number;
};

function decodeRenderablePng(pngBytes: Uint8Array): RenderablePng {
  let image: ReturnType<typeof decodePng>;

  try {
    image = decodePng(pngBytes, { checkCrc: true });
  } catch (error: unknown) {
    throw new BackupError('generation-failed', { cause: error });
  }

  if (
    image.depth !== 8 ||
    (image.channels !== 3 && image.channels !== 4) ||
    !(image.data instanceof Uint8Array || image.data instanceof Uint8ClampedArray)
  ) {
    throw new BackupError('generation-failed');
  }

  return {
    channels: image.channels,
    data: new Uint8Array(image.data.buffer, image.data.byteOffset, image.data.byteLength),
    height: image.height,
    width: image.width,
  };
}

function drawImage(
  pixels: Uint8Array,
  iconPngBytes: Uint8Array,
  destinationX: number,
  destinationY: number,
  destinationSize: number,
): void {
  const icon = decodeRenderablePng(iconPngBytes);

  for (let y = 0; y < destinationSize; y += 1) {
    const sourceY = Math.min(icon.height - 1, Math.floor((y / destinationSize) * icon.height));

    for (let x = 0; x < destinationSize; x += 1) {
      const sourceX = Math.min(icon.width - 1, Math.floor((x / destinationSize) * icon.width));
      const [red, green, blue, alpha] = getSourcePixel(
        icon.data,
        icon.channels,
        icon.width,
        sourceX,
        sourceY,
      );
      setPixel(
        pixels,
        BACKUP_CARRIER_WIDTH,
        destinationX + x,
        destinationY + y,
        [red, green, blue],
        alpha,
      );
    }
  }
}

function drawTextOverlay(pixels: Uint8Array, overlayPngBytes: Uint8Array): void {
  const overlay = decodeRenderablePng(overlayPngBytes);

  if (
    overlay.channels !== CHANNELS ||
    overlay.width !== BACKUP_CARRIER_WIDTH ||
    overlay.height !== BACKUP_CARRIER_HEIGHT
  ) {
    throw new BackupError('generation-failed');
  }

  for (let offset = 0; offset < overlay.data.length; offset += CHANNELS) {
    const alpha = overlay.data[offset + 3];

    if (alpha === 0) {
      continue;
    }

    if (alpha === 255) {
      pixels[offset] = overlay.data[offset];
      pixels[offset + 1] = overlay.data[offset + 1];
      pixels[offset + 2] = overlay.data[offset + 2];
      continue;
    }

    const sourceAlpha = alpha / 255;
    pixels[offset] = Math.round(
      overlay.data[offset] * sourceAlpha + pixels[offset] * (1 - sourceAlpha),
    );
    pixels[offset + 1] = Math.round(
      overlay.data[offset + 1] * sourceAlpha + pixels[offset + 1] * (1 - sourceAlpha),
    );
    pixels[offset + 2] = Math.round(
      overlay.data[offset + 2] * sourceAlpha + pixels[offset + 2] * (1 - sourceAlpha),
    );
  }
}

function getTextWidth(text: string, scale: number): number {
  return Math.max(0, text.length * 6 * scale - scale);
}

function drawText(
  pixels: Uint8Array,
  text: string,
  centerX: number,
  top: number,
  scale: number,
  color: RgbColor,
): void {
  const normalizedText = text.toUpperCase();
  let cursorX = Math.round(centerX - getTextWidth(normalizedText, scale) / 2);

  for (const character of normalizedText) {
    const glyph = GLYPHS[character];

    if (!glyph) {
      throw new BackupError('generation-failed');
    }

    glyph.forEach((row, rowIndex) => {
      for (let columnIndex = 0; columnIndex < row.length; columnIndex += 1) {
        if (row[columnIndex] !== '1') {
          continue;
        }

        const pixelX = cursorX + columnIndex * scale;
        const pixelY = top + rowIndex * scale;

        for (let offsetY = 0; offsetY < scale; offsetY += 1) {
          for (let offsetX = 0; offsetX < scale; offsetX += 1) {
            setPixel(pixels, BACKUP_CARRIER_WIDTH, pixelX + offsetX, pixelY + offsetY, color);
          }
        }
      }
    });

    cursorX += 6 * scale;
  }
}

function formatCarrierDate(exportedAt: Date): string {
  const year = exportedAt.getFullYear().toString().padStart(4, '0');
  const month = (exportedAt.getMonth() + 1).toString().padStart(2, '0');
  const day = exportedAt.getDate().toString().padStart(2, '0');
  const hour = exportedAt.getHours().toString().padStart(2, '0');
  const minute = exportedAt.getMinutes().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
}

function getCarrierSlotOffset(slotIndex: number): number {
  const pixelIndex = Math.floor(slotIndex / EMBEDDED_CHANNELS_PER_PIXEL);
  const channelIndex = slotIndex % EMBEDDED_CHANNELS_PER_PIXEL;
  return pixelIndex * CHANNELS + channelIndex;
}

function getCarrierCapacityBytes(pixels: Uint8Array): number {
  const availableBits = (pixels.length / CHANNELS) * EMBEDDED_CHANNELS_PER_PIXEL;
  return Math.floor(availableBits / 8) - LENGTH_PREFIX_BYTES;
}

function writeEmbeddedBytes(pixels: Uint8Array, bytes: Uint8Array): void {
  for (let bitIndex = 0; bitIndex < bytes.length * 8; bitIndex += 1) {
    const sourceByte = bytes[Math.floor(bitIndex / 8)];
    const sourceBit = (sourceByte >> (7 - (bitIndex % 8))) & 1;
    const carrierOffset = getCarrierSlotOffset(bitIndex);
    pixels[carrierOffset] = (pixels[carrierOffset] & 0xfe) | sourceBit;
  }
}

function readEmbeddedBytes(pixels: Uint8Array, byteLength: number): Uint8Array {
  const bytes = new Uint8Array(byteLength);

  for (let bitIndex = 0; bitIndex < byteLength * 8; bitIndex += 1) {
    const carrierOffset = getCarrierSlotOffset(bitIndex);
    const carrierBit = pixels[carrierOffset] & 1;
    const outputByteIndex = Math.floor(bitIndex / 8);
    bytes[outputByteIndex] |= carrierBit << (7 - (bitIndex % 8));
  }

  return bytes;
}

function encodeEnvelopeLength(length: number): Uint8Array {
  const bytes = new Uint8Array(LENGTH_PREFIX_BYTES);
  new DataView(bytes.buffer).setUint32(0, length, false);
  return bytes;
}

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

export function createCarrierPixels(
  iconPngBytes: Uint8Array,
  textOverlayPngBytes: Uint8Array,
  exportedAt: Date,
): Uint8Array {
  const pixels = new Uint8Array(BACKUP_CARRIER_WIDTH * BACKUP_CARRIER_HEIGHT * CHANNELS);
  fill(pixels, COLORS.background);

  fillRoundedRectangle(pixels, 72, 72, 880, 700, 48, COLORS.brandSubtle);
  drawImage(pixels, iconPngBytes, 384, 145, 256);

  fillRoundedRectangle(pixels, 72, 840, 880, 405, 42, COLORS.surface);
  fillRoundedRectangle(pixels, 154, 910, 716, 8, 4, COLORS.action);
  drawTextOverlay(pixels, textOverlayPngBytes);
  drawText(
    pixels,
    formatCarrierDate(exportedAt),
    BACKUP_CARRIER_WIDTH / 2,
    1075,
    4,
    COLORS.textSecondary,
  );

  return pixels;
}

export async function getCarrierDigest(
  pixels: Uint8Array,
  envelopeByteLength: number,
): Promise<string> {
  if (envelopeByteLength <= 0 || envelopeByteLength > getCarrierCapacityBytes(pixels)) {
    throw new BackupError('invalid-backup');
  }

  const usedBitCount = (LENGTH_PREFIX_BYTES + envelopeByteLength) * 8;

  for (let slotIndex = 0; slotIndex < usedBitCount; slotIndex += 1) {
    const carrierOffset = getCarrierSlotOffset(slotIndex);
    pixels[carrierOffset] &= 0xfe;
  }

  const digestInput = new Uint8Array(8 + pixels.length);
  const dimensionView = new DataView(digestInput.buffer, digestInput.byteOffset, 8);
  dimensionView.setUint32(0, BACKUP_CARRIER_WIDTH, false);
  dimensionView.setUint32(4, BACKUP_CARRIER_HEIGHT, false);
  digestInput.set(pixels, 8);
  let digestBytes: Uint8Array | null = null;

  try {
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
    envelope.length > getCarrierCapacityBytes(pixels)
  ) {
    throw new BackupError('backup-too-large');
  }

  const embeddedBytes = new Uint8Array(LENGTH_PREFIX_BYTES + envelope.length);
  embeddedBytes.set(encodeEnvelopeLength(envelope.length));
  embeddedBytes.set(envelope, LENGTH_PREFIX_BYTES);
  writeEmbeddedBytes(pixels, embeddedBytes);
  embeddedBytes.fill(0);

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
  const prefix = readEmbeddedBytes(pixels, LENGTH_PREFIX_BYTES);
  const envelopeLength = new DataView(prefix.buffer).getUint32(0, false);
  prefix.fill(0);

  if (
    envelopeLength <= 0 ||
    envelopeLength > MAX_ENVELOPE_BYTES ||
    envelopeLength > getCarrierCapacityBytes(pixels)
  ) {
    throw new BackupError('invalid-backup');
  }

  const embeddedBytes = readEmbeddedBytes(pixels, LENGTH_PREFIX_BYTES + envelopeLength);
  const envelope = embeddedBytes.slice(LENGTH_PREFIX_BYTES);
  embeddedBytes.fill(0);

  return { envelope, pixels };
}
