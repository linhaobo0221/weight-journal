import { unzlibSync, zlibSync } from 'fflate/browser';
import {
  throwIfBackupCancelled,
  waitForBackupIdle,
} from '@/features/settings/api/backupScheduling';
import {
  BackupError,
  backupPayloadLimitBytes,
  backupPlaintextLimitBytes,
} from '@/features/settings/model/backupData';

const blockLengthBytes = 65_536;

const compressedBlockLimitBytes = blockLengthBytes + 1_024;

const lengthFieldBytes = 4;

/** fflate 解压不核对 zlib 尾部校验和，必须补上才接受完整的原始数据。 */
function getAdler32(data: Uint8Array): number {
  let lowSum = 1;
  let highSum = 0;

  for (const byte of data) {
    lowSum = (lowSum + byte) % 65_521;
    highSum = (highSum + lowSum) % 65_521;
  }

  return ((highSum << 16) | lowSum) >>> 0;
}

function decompressBlock({
  compressed,
  expectedLengthBytes,
}: Readonly<{ compressed: Uint8Array; expectedLengthBytes: number }>): Uint8Array {
  // out 太小时库会截断；多留一个字节才能区分刚好填满和超长输出。
  const buffer = new Uint8Array(expectedLengthBytes + 1);

  try {
    const decoded = unzlibSync(compressed, { out: buffer });
    const view = new DataView(compressed.buffer, compressed.byteOffset, compressed.byteLength);

    if (
      decoded.length !== expectedLengthBytes ||
      getAdler32(decoded) !== view.getUint32(compressed.length - lengthFieldBytes, false)
    ) {
      throw new BackupError('prepare');
    }

    return decoded;
  } catch (error) {
    buffer.fill(0);

    throw error;
  }
}

/** 64 KiB 独立块让两端共用同步编解码，批间让出线程，不需要 Web Worker。 */
export async function compressBackupData({
  plaintext,
  signal,
}: Readonly<{ plaintext: Uint8Array; signal: AbortSignal }>): Promise<Uint8Array> {
  throwIfBackupCancelled(signal);

  if (plaintext.length === 0 || plaintext.length > backupPlaintextLimitBytes) {
    throw new BackupError('capacity');
  }

  const blocks: Uint8Array[] = [];
  let payloadLengthBytes = lengthFieldBytes;

  try {
    for (let offsetBytes = 0; offsetBytes < plaintext.length; offsetBytes += blockLengthBytes) {
      await waitForBackupIdle(signal);

      const block = zlibSync(plaintext.subarray(offsetBytes, offsetBytes + blockLengthBytes), {
        level: 6,
      });

      blocks.push(block);
      payloadLengthBytes += lengthFieldBytes + block.length;

      if (
        block.length > compressedBlockLimitBytes ||
        payloadLengthBytes > backupPayloadLimitBytes
      ) {
        throw new BackupError('capacity');
      }
    }

    throwIfBackupCancelled(signal);

    const payload = new Uint8Array(payloadLengthBytes);
    const view = new DataView(payload.buffer);
    let offsetBytes = lengthFieldBytes;

    view.setUint32(0, plaintext.length, false);

    for (const block of blocks) {
      view.setUint32(offsetBytes, block.length, false);
      payload.set(block, offsetBytes + lengthFieldBytes);
      offsetBytes += lengthFieldBytes + block.length;
    }

    return payload;
  } finally {
    for (const block of blocks) {
      block.fill(0);
    }
  }
}

/** 仅用于认证后的 v3 载荷；长度和每块输出都受限，任一错误拒绝整份数据。 */
export async function decompressBackupData({
  payload,
  signal,
}: Readonly<{ payload: Uint8Array; signal: AbortSignal }>): Promise<Uint8Array> {
  throwIfBackupCancelled(signal);

  if (payload.length <= lengthFieldBytes || payload.length > backupPayloadLimitBytes) {
    throw new BackupError('prepare');
  }

  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  const plaintextLengthBytes = view.getUint32(0, false);

  if (plaintextLengthBytes === 0 || plaintextLengthBytes > backupPlaintextLimitBytes) {
    throw new BackupError('prepare');
  }

  const plaintext = new Uint8Array(plaintextLengthBytes);
  let sourceOffsetBytes = lengthFieldBytes;
  let succeeded = false;

  try {
    for (
      let outputOffsetBytes = 0;
      outputOffsetBytes < plaintext.length;
      outputOffsetBytes += blockLengthBytes
    ) {
      await waitForBackupIdle(signal);

      if (sourceOffsetBytes + lengthFieldBytes > payload.length) {
        throw new BackupError('prepare');
      }

      const compressedLengthBytes = view.getUint32(sourceOffsetBytes, false);

      sourceOffsetBytes += lengthFieldBytes;

      if (
        compressedLengthBytes < 8 ||
        compressedLengthBytes > compressedBlockLimitBytes ||
        sourceOffsetBytes + compressedLengthBytes > payload.length
      ) {
        throw new BackupError('prepare');
      }

      const decoded = decompressBlock({
        compressed: payload.subarray(sourceOffsetBytes, sourceOffsetBytes + compressedLengthBytes),
        expectedLengthBytes: Math.min(blockLengthBytes, plaintext.length - outputOffsetBytes),
      });

      try {
        plaintext.set(decoded, outputOffsetBytes);
      } finally {
        decoded.fill(0);
      }

      sourceOffsetBytes += compressedLengthBytes;
    }

    if (sourceOffsetBytes !== payload.length) {
      throw new BackupError('prepare');
    }

    throwIfBackupCancelled(signal);
    succeeded = true;

    return plaintext;
  } catch (error) {
    if (signal.aborted || error instanceof BackupError) {
      throw error;
    }

    throw new BackupError('prepare');
  } finally {
    if (!succeeded) {
      plaintext.fill(0);
    }
  }
}
