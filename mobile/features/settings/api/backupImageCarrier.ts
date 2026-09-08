import { validateBackupEnvelope } from '@/features/settings/api/backupCrypto';
import { getBackupPngCodec } from '@/features/settings/api/backupPngCodec';
import {
  throwIfBackupCancelled,
  waitForBackupIdle,
} from '@/features/settings/api/backupScheduling';
import {
  BackupError,
  backupEnvelopeOverheadBytes,
  backupPayloadLimitBytes,
} from '@/features/settings/model/backupData';
import { backupImageMaxPixels } from '@/features/settings/model/backupImage';

type CarrierPixels = Readonly<{ width: number; height: number; data: Uint8Array }>;

async function decodeBase64({
  value,
  signal,
}: Readonly<{ value: string; signal: AbortSignal }>): Promise<Uint8Array> {
  const encoded = value.replace(/\s/g, '');

  if (encoded.length > 32_000_000) {
    throw new BackupError('capacity');
  }

  const padding = encoded.endsWith('==') ? 2 : Number(encoded.endsWith('='));
  const output = new Uint8Array((encoded.length / 4) * 3 - padding);
  let offsetBytes = 0;

  for (let offset = 0; offset < encoded.length; offset += 16_384) {
    await waitForBackupIdle(signal);

    const binary = atob(encoded.slice(offset, offset + 16_384));

    for (let index = 0; index < binary.length; index += 1) {
      output[offsetBytes] = binary.charCodeAt(index);
      offsetBytes += 1;
    }
  }

  return output;
}

/** 先检查 IHDR 尺寸再解压，避免损坏图片触发无界内存分配。 */
async function decodeCarrier({
  png,
  signal,
}: Readonly<{ png: Uint8Array; signal: AbortSignal }>): Promise<CarrierPixels> {
  const codec = getBackupPngCodec();

  if (png.length < 33 || !codec.hasPngSignature(png)) {
    throw new BackupError('prepare');
  }

  const header = new DataView(png.buffer, png.byteOffset, png.byteLength);
  const width = header.getUint32(16, false);
  const height = header.getUint32(20, false);

  if (width === 0 || height === 0 || width * height > backupImageMaxPixels) {
    throw new BackupError('capacity');
  }

  await waitForBackupIdle(signal);

  const decoded = codec.decode(png, { checkCrc: true });

  if (![3, 4].includes(decoded.channels) || ![8, 16].includes(decoded.depth)) {
    throw new BackupError('prepare');
  }

  const pixels = new Uint8Array(width * height * 3);
  const maximum = decoded.depth === 16 ? 65535 : 255;

  for (let offset = 0; offset < width * height; offset += 8192) {
    await waitForBackupIdle(signal);

    const end = Math.min(width * height, offset + 8192);

    for (let pixel = offset; pixel < end; pixel += 1) {
      const source = pixel * decoded.channels;

      if (decoded.channels === 4 && decoded.data[source + 3] !== maximum) {
        throw new BackupError('prepare');
      }

      for (let channel = 0; channel < 3; channel += 1) {
        const value = decoded.data[source + channel];

        pixels[pixel * 3 + channel] = decoded.depth === 16 ? value >>> 8 : value;
      }
    }
  }

  return { width, height, data: pixels };
}

/** 同旧版：每个 RGB 通道最低位保存一位，长度前缀和数据均为最高位优先。 */
async function embedEnvelope({
  carrier,
  envelope,
  signal,
}: Readonly<{
  carrier: CarrierPixels;
  envelope: Uint8Array;
  signal: AbortSignal;
}>): Promise<void> {
  const payload = new Uint8Array(envelope.length + 4);

  if (payload.length * 8 > carrier.data.length) {
    throw new BackupError('capacity');
  }

  new DataView(payload.buffer).setUint32(0, envelope.length, false);
  payload.set(envelope, 4);

  for (let offset = 0; offset < payload.length; offset += 2048) {
    await waitForBackupIdle(signal);

    const end = Math.min(payload.length, offset + 2048);

    for (let index = offset; index < end; index += 1) {
      for (let bit = 0; bit < 8; bit += 1) {
        const channel = index * 8 + bit;

        carrier.data[channel] =
          (carrier.data[channel] & 0xfe) | ((payload[index] >>> (7 - bit)) & 1);
      }
    }
  }
}

function readCarrierByte({
  pixels,
  byteIndex,
}: Readonly<{ pixels: Uint8Array; byteIndex: number }>): number {
  let value = 0;

  for (let bit = 0; bit < 8; bit += 1) {
    value = (value << 1) | (pixels[byteIndex * 8 + bit] & 1);
  }

  return value;
}

/** 保存前从最终 PNG 提取；后续恢复也可复用这一严格的原图读取入口。 */
export async function extractBackupImage({
  png,
  signal,
}: Readonly<{ png: Uint8Array; signal: AbortSignal }>): Promise<Uint8Array> {
  const carrier = await decodeCarrier({ png, signal });
  const prefix = new Uint8Array(4);

  if (carrier.data.length < 32) {
    throw new BackupError('prepare');
  }

  for (let index = 0; index < 4; index += 1) {
    prefix[index] = readCarrierByte({ pixels: carrier.data, byteIndex: index });
  }

  const lengthBytes = new DataView(prefix.buffer).getUint32(0, false);

  if (
    lengthBytes > backupPayloadLimitBytes + backupEnvelopeOverheadBytes ||
    (lengthBytes + 4) * 8 > carrier.data.length
  ) {
    throw new BackupError('prepare');
  }

  const envelope = new Uint8Array(lengthBytes);

  for (let offset = 0; offset < lengthBytes; offset += 2048) {
    await waitForBackupIdle(signal);

    const end = Math.min(lengthBytes, offset + 2048);

    for (let index = offset; index < end; index += 1) {
      envelope[index] = readCarrierByte({ pixels: carrier.data, byteIndex: index + 4 });
    }
  }

  validateBackupEnvelope(envelope);

  return envelope;
}

export async function createBackupImage({
  base64,
  envelope,
  signal,
}: Readonly<{
  base64: string;
  envelope: Uint8Array;
  signal: AbortSignal;
}>): Promise<Uint8Array> {
  validateBackupEnvelope(envelope);

  const rendered = await decodeBase64({ value: base64, signal });
  const carrier = await decodeCarrier({ png: rendered, signal });

  await embedEnvelope({ carrier, envelope, signal });
  await waitForBackupIdle(signal);

  const png = getBackupPngCodec().encode(
    { ...carrier, channels: 3, depth: 8 },
    { zlib: { level: 1 } },
  );

  const extracted = await extractBackupImage({ png, signal });

  if (extracted.length !== envelope.length) {
    throw new BackupError('prepare');
  }

  for (let offset = 0; offset < envelope.length; offset += 16_384) {
    await waitForBackupIdle(signal);

    const end = Math.min(envelope.length, offset + 16_384);

    for (let index = offset; index < end; index += 1) {
      if (extracted[index] !== envelope[index]) {
        throw new BackupError('prepare');
      }
    }
  }

  throwIfBackupCancelled(signal);

  return png;
}
