import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  card: {
    paddingTop: 18,
    paddingHorizontal: spacing.card,
    paddingBottom: spacing.small,
    borderRadius: radii.horizon,
    backgroundColor: colors.peach,
  },

  labelSlot: { paddingVertical: 1 },

  label: { ...typography.body, color: colors.ink },

  // 86 高原始文字框居中容纳 90 行高，保留其上下各 2 的字形外延。
  readoutViewport: { marginTop: 4, flexGrow: 0 },

  readoutContent: { alignItems: 'center' },

  readout: { flexDirection: 'row', alignItems: 'baseline', gap: 20 },

  number: {
    fontFamily: fontFamilies.latin.regular,
    fontVariant: ['tabular-nums'],
    color: colors.ink,
  },

  unit: { fontSize: 20, lineHeight: 28, color: colors.muted },

  // 共通滑尺刻度前的触控留白计入 6 的可见间距，避免读数与滑尺重复计高。
  ruler: {
    marginTop: 6 - (measurementRuler.baseline - measurementRuler.indicatorHeight),
  },
});

/** Figma 的 90 行高由外层排版区域承载，原生数字按字体自身高度测量基线。 */
export function getGoalReadoutViewportStyle(fontScale: number): ViewStyle {
  return { height: 90 * Math.max(1, Math.min(fontScale, 1.5)) };
}
