type PngCodec = typeof import('fast-png');

const NativeTextDecoder = globalThis.TextDecoder;

let codec: PngCodec | null = null;

/** fast-png 的 tEXt 模块初始化需要 Latin-1，Hermes 原生仅提供 UTF-8。 */
class PngTextDecoder extends NativeTextDecoder {
  private readonly latin1: boolean;

  constructor(label?: string, options?: TextDecoderOptions) {
    const latin1 = ['latin1', 'latin-1', 'iso-8859-1'].includes((label ?? '').toLowerCase());

    super(latin1 ? 'utf-8' : label, options);
    this.latin1 = latin1;
  }

  decode(input?: ArrayBuffer | ArrayBufferView, options?: TextDecodeOptions): string {
    if (!this.latin1) {
      return super.decode(input, options);
    }

    if (!input) {
      return '';
    }

    const bytes =
      input instanceof ArrayBuffer
        ? new Uint8Array(input)
        : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);

    let text = '';

    for (let offset = 0; offset < bytes.length; offset += 4096) {
      text += String.fromCharCode(...bytes.subarray(offset, offset + 4096));
    }

    return text;
  }
}

/** 兼容范围限定为同步加载，不修改依赖文件，也不永久替换全局解码器。 */
export function getBackupPngCodec(): PngCodec {
  if (codec) {
    return codec;
  }

  const previous = globalThis.TextDecoder;

  try {
    globalThis.TextDecoder = PngTextDecoder;
    codec = require('fast-png') as PngCodec;

    return codec;
  } finally {
    globalThis.TextDecoder = previous;
  }
}
