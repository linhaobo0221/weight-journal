import { APP_LOCALES } from '@/shared/constants/translations';
import { formatDisplayDate } from '@/shared/utils/formatDisplayDate';

import { BackupCanvas, type RgbColor } from './backupCanvas';
import { BACKUP_CARRIER_WIDTH } from './carrierFormat';

const COLORS = {
  action: [242, 140, 58] as RgbColor,
  background: [250, 250, 247] as RgbColor,
  brand: [95, 125, 111] as RgbColor,
  brandSubtle: [232, 240, 236] as RgbColor,
  surface: [255, 255, 255] as RgbColor,
  text: [26, 26, 26] as RgbColor,
  textSecondary: [115, 106, 97] as RgbColor,
};

function formatCarrierDate(exportedAt: Date): string {
  // Portable backup images retain a locale-neutral, year-first date.
  const date = formatDisplayDate(exportedAt, APP_LOCALES.CHINESE);
  const hour = exportedAt.getHours().toString().padStart(2, '0');
  const minute = exportedAt.getMinutes().toString().padStart(2, '0');
  return `${date} ${hour}:${minute}`;
}

export function createCarrierPixels(
  iconPngBytes: Uint8Array,
  textOverlayPngBytes: Uint8Array,
  exportedAt: Date,
): Uint8Array {
  const canvas = new BackupCanvas();
  canvas.fill(COLORS.background);

  canvas.fillRoundedRectangle(72, 72, 880, 700, 48, COLORS.brandSubtle);
  canvas.drawImage(iconPngBytes, 384, 145, 256);

  canvas.fillRoundedRectangle(72, 840, 880, 405, 42, COLORS.surface);
  canvas.fillRoundedRectangle(154, 910, 716, 8, 4, COLORS.action);
  canvas.drawTextOverlay(textOverlayPngBytes);
  canvas.drawText(
    formatCarrierDate(exportedAt),
    BACKUP_CARRIER_WIDTH / 2,
    1075,
    4,
    COLORS.textSecondary,
  );

  return canvas.pixels;
}
