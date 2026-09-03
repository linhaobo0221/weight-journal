type PngCodec = typeof import('fast-png');

function isLatin1Label(label: string | undefined): boolean {
  const normalizedLabel = (label ?? 'utf-8').trim().toLowerCase();
  return (
    normalizedLabel === 'latin1' ||
    normalizedLabel === 'latin-1' ||
    normalizedLabel === 'iso-8859-1'
  );
}

function toBytes(input: ArrayBuffer | ArrayBufferView | undefined): Uint8Array {
  if (input === undefined) {
    return new Uint8Array();
  }

  if (input instanceof ArrayBuffer) {
    return new Uint8Array(input);
  }

  return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
}

function decodeLatin1(input: ArrayBuffer | ArrayBufferView | undefined): string {
  const bytes = toBytes(input);
  const chunkSize = 4_096;
  let value = '';

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length));
    const codeUnits = Array.from(chunk);
    value += String.fromCharCode(...codeUnits);
  }

  return value;
}

let pngCodec: PngCodec | null = null;

/** The shim is scoped to the synchronous codec load; merely importing backup code has no effect. */
function getPngCodec(): PngCodec {
  if (pngCodec) return pngCodec;
  const NativeTextDecoder = globalThis.TextDecoder;

  class PngCompatibleTextDecoder {
    readonly encoding: string;
    readonly fatal: boolean;
    readonly ignoreBOM: boolean;
    private readonly isLatin1: boolean;
    private readonly nativeDecoder: TextDecoder | null;

    constructor(label?: string, options?: TextDecoderOptions) {
      this.isLatin1 = isLatin1Label(label);
      this.nativeDecoder = this.isLatin1 ? null : new NativeTextDecoder(label, options);
      this.encoding = this.isLatin1 ? 'windows-1252' : (this.nativeDecoder?.encoding ?? 'utf-8');
      this.fatal = this.nativeDecoder?.fatal ?? false;
      this.ignoreBOM = this.nativeDecoder?.ignoreBOM ?? false;
    }

    decode(input?: ArrayBuffer | ArrayBufferView, options?: TextDecodeOptions): string {
      if (this.isLatin1) {
        return decodeLatin1(input);
      }

      return this.nativeDecoder?.decode(input, options) ?? '';
    }
  }

  try {
    globalThis.TextDecoder = PngCompatibleTextDecoder as unknown as typeof TextDecoder;
    pngCodec = require('fast-png') as PngCodec;
    return pngCodec;
  } finally {
    globalThis.TextDecoder = NativeTextDecoder;
  }
}

export const decodePng: PngCodec['decode'] = (...args) => getPngCodec().decode(...args);
export const encodePng: PngCodec['encode'] = (...args) => getPngCodec().encode(...args);
export const hasPngSignature: PngCodec['hasPngSignature'] = (...args) =>
  getPngCodec().hasPngSignature(...args);
