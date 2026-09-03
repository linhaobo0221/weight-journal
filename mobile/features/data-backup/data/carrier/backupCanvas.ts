import { BackupError } from '../backupTypes';
import { decodePng } from '../reactNativePngCodec';
import { GLYPHS } from './bitmapGlyphs';
import {
  BACKUP_CARRIER_HEIGHT,
  BACKUP_CARRIER_WIDTH,
  CARRIER_CHANNELS as CHANNELS,
} from './carrierFormat';

export type RgbColor = readonly [number, number, number];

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

/** Raster operations belong to this bitmap, separate from encrypted payload and PNG transport. */
export class BackupCanvas {
  readonly pixels = new Uint8Array(BACKUP_CARRIER_WIDTH * BACKUP_CARRIER_HEIGHT * CHANNELS);

  private setPixel(x: number, y: number, color: RgbColor, alpha = 255): void {
    if (x < 0 || x >= BACKUP_CARRIER_WIDTH || y < 0 || y >= BACKUP_CARRIER_HEIGHT) {
      return;
    }

    const offset = (y * BACKUP_CARRIER_WIDTH + x) * CHANNELS;

    if (alpha === 255) {
      this.pixels[offset] = color[0];
      this.pixels[offset + 1] = color[1];
      this.pixels[offset + 2] = color[2];
      this.pixels[offset + 3] = 255;
      return;
    }

    const sourceAlpha = alpha / 255;
    this.pixels[offset] = Math.round(
      color[0] * sourceAlpha + this.pixels[offset] * (1 - sourceAlpha),
    );
    this.pixels[offset + 1] = Math.round(
      color[1] * sourceAlpha + this.pixels[offset + 1] * (1 - sourceAlpha),
    );
    this.pixels[offset + 2] = Math.round(
      color[2] * sourceAlpha + this.pixels[offset + 2] * (1 - sourceAlpha),
    );
    this.pixels[offset + 3] = 255;
  }

  fill(color: RgbColor): void {
    for (let offset = 0; offset < this.pixels.length; offset += CHANNELS) {
      this.pixels[offset] = color[0];
      this.pixels[offset + 1] = color[1];
      this.pixels[offset + 2] = color[2];
      this.pixels[offset + 3] = 255;
    }
  }

  fillRoundedRectangle(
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
          this.setPixel(currentX, currentY, color);
        }
      }
    }
  }

  drawImage(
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
        this.setPixel(destinationX + x, destinationY + y, [red, green, blue], alpha);
      }
    }
  }

  drawTextOverlay(overlayPngBytes: Uint8Array): void {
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
        this.pixels[offset] = overlay.data[offset];
        this.pixels[offset + 1] = overlay.data[offset + 1];
        this.pixels[offset + 2] = overlay.data[offset + 2];
        continue;
      }

      const sourceAlpha = alpha / 255;
      this.pixels[offset] = Math.round(
        overlay.data[offset] * sourceAlpha + this.pixels[offset] * (1 - sourceAlpha),
      );
      this.pixels[offset + 1] = Math.round(
        overlay.data[offset + 1] * sourceAlpha + this.pixels[offset + 1] * (1 - sourceAlpha),
      );
      this.pixels[offset + 2] = Math.round(
        overlay.data[offset + 2] * sourceAlpha + this.pixels[offset + 2] * (1 - sourceAlpha),
      );
    }
  }

  drawText(text: string, centerX: number, top: number, scale: number, color: RgbColor): void {
    const normalizedText = text.toUpperCase();
    let cursorX = Math.round(centerX - Math.max(0, normalizedText.length * 6 * scale - scale) / 2);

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
              this.setPixel(pixelX + offsetX, pixelY + offsetY, color);
            }
          }
        }
      });

      cursorX += 6 * scale;
    }
  }
}
