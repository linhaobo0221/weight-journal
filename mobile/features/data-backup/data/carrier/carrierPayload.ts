import { BackupError } from '../backupTypes';
import {
  CARRIER_CHANNELS,
  CARRIER_EMBEDDED_CHANNELS,
  CARRIER_LENGTH_PREFIX_BYTES,
  MAX_CARRIER_ENVELOPE_BYTES,
} from './carrierFormat';

/** RGB bit operations over an explicitly owned pixel buffer; alpha is never used as payload. */
export class CarrierPayload {
  constructor(private readonly pixels: Uint8Array) {}

  get capacity(): number {
    return (
      Math.floor(((this.pixels.length / CARRIER_CHANNELS) * CARRIER_EMBEDDED_CHANNELS) / 8) -
      CARRIER_LENGTH_PREFIX_BYTES
    );
  }

  private slotOffset(index: number): number {
    return (
      Math.floor(index / CARRIER_EMBEDDED_CHANNELS) * CARRIER_CHANNELS +
      (index % CARRIER_EMBEDDED_CHANNELS)
    );
  }

  embed(envelope: Uint8Array): void {
    const bytes = new Uint8Array(CARRIER_LENGTH_PREFIX_BYTES + envelope.length);
    new DataView(bytes.buffer).setUint32(0, envelope.length, false);
    bytes.set(envelope, CARRIER_LENGTH_PREFIX_BYTES);
    try {
      for (let bitIndex = 0; bitIndex < bytes.length * 8; bitIndex += 1) {
        const bit = (bytes[Math.floor(bitIndex / 8)] >> (7 - (bitIndex % 8))) & 1;
        const offset = this.slotOffset(bitIndex);
        this.pixels[offset] = (this.pixels[offset] & 0xfe) | bit;
      }
    } finally {
      bytes.fill(0);
    }
  }

  private readBytes(length: number): Uint8Array {
    const bytes = new Uint8Array(length);
    for (let bitIndex = 0; bitIndex < length * 8; bitIndex += 1) {
      bytes[Math.floor(bitIndex / 8)] |=
        (this.pixels[this.slotOffset(bitIndex)] & 1) << (7 - (bitIndex % 8));
    }
    return bytes;
  }

  extract(): Uint8Array {
    const prefix = this.readBytes(CARRIER_LENGTH_PREFIX_BYTES);
    const length = new DataView(prefix.buffer).getUint32(0, false);
    prefix.fill(0);
    if (length <= 0 || length > MAX_CARRIER_ENVELOPE_BYTES || length > this.capacity) {
      throw new BackupError('invalid-backup');
    }
    const bytes = this.readBytes(CARRIER_LENGTH_PREFIX_BYTES + length);
    try {
      return bytes.slice(CARRIER_LENGTH_PREFIX_BYTES);
    } finally {
      bytes.fill(0);
    }
  }

  /** Mutates only the caller-owned scratch buffer used for hashing. */
  maskEmbeddingBits(envelopeLength: number): void {
    if (envelopeLength <= 0 || envelopeLength > this.capacity)
      throw new BackupError('invalid-backup');
    const bitCount = (CARRIER_LENGTH_PREFIX_BYTES + envelopeLength) * 8;
    for (let index = 0; index < bitCount; index += 1) this.pixels[this.slotOffset(index)] &= 0xfe;
  }
}
