import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  card: {
    paddingTop: spacing.card,
    paddingHorizontal: spacing.card,
    paddingBottom: 14,
    borderRadius: radii.horizon,
    backgroundColor: colors.white,
  },

  labelSlot: { paddingVertical: 1 },

  label: { ...typography.body, color: colors.muted },

  // 104:473 的 101 行高在 96 文本框垂直居中，从卡内 y48.5 开始。
  readoutViewport: { marginTop: 6.5, flexGrow: 0 },

  readoutContent: { alignItems: 'center' },

  readout: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.card },

  number: {
    padding: 0,
    fontFamily: fontFamilies.latin.regular,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlign: 'left',
    color: colors.ink,
  },

  unit: { fontSize: 20, lineHeight: 28, color: colors.muted },

  // 保持中央标记 y157；共通滑尺前方的触控留白与读数空白重合。
  ruler: { marginTop: 7.5 - (measurementRuler.baseline - measurementRuler.indicatorHeight) },

  hintSlot: { marginTop: 7, paddingVertical: 1.5 },

  hint: { ...typography.progress, color: colors.muted },
});

export function getHeightReadoutStyles(
  fontScale: number,
): Readonly<{ viewport: ViewStyle; number: TextStyle }> {
  const scale = Math.max(1, Math.min(fontScale, 1.5));

  return {
    viewport: { height: 101 * scale },

    number: { width: 144 * scale, fontSize: 72 * scale },
  };
}
