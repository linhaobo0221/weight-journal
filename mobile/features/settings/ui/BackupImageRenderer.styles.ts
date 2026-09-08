import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // 保留非空绘制区域供原生 SVG 导出；放在页面背景下方，不占布局或触摸区域。
  exportHost: { position: 'absolute', top: 0, left: 0, width: 1, height: 1, overflow: 'hidden' },
});

export const drawing = {
  paper: colors.paper,
  background: colors.night,
  cornerRadius: 24,

  brand: { x: 20, y: 20, width: 44, height: 44 },

  title: { x: 78, centerY: 33, fontSize: 17, fill: colors.white },

  type: { x: 78, centerY: 55, fontSize: 12, fill: colors.nightMuted },

  rule: { x: 20, y: 82, width: 305, height: 1, fill: colors.nightMuted, opacity: 0.25 },

  count: { x: 20, centerY: 126, fontSize: 48, fill: colors.white },

  countLabel: { centerY: 137, fontSize: 14, fill: colors.nightMuted, gap: 16 },

  date: { x: 20, centerY: 179, fontSize: 13, fill: colors.nightMuted },

  encrypted: { x: 325, centerY: 179, fontSize: 12, fill: colors.peach },
} as const;

/** 字体 hhea 的升部/降部决定基线，不能用系统字体或按图片宽度缩字。 */
export function getExportTextBaseline({
  centerY,
  fontSize,
  latin,
}: Readonly<{
  centerY: number;
  fontSize: number;
  latin: boolean;
}>): number {
  const baselineOffset = latin ? 0.36376953125 : 0.436;

  return centerY + fontSize * baselineOffset;
}
