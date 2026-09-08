import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  // 内描边占 1 pt；文字距卡片上 / 左 / 右边界仍为 16，按真实 31 行高排版。
  card: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radii.button,
    paddingHorizontal: spacing.regular - 1,
    paddingTop: spacing.regular - 1,
    paddingBottom: spacing.regular,
    gap: spacing.optionGap,
  },

  invalid: { borderColor: colors.error },

  labelSlot: { paddingVertical: 0.5 },

  label: { ...typography.progress, color: colors.muted },

  // 源稿在 28 pt 槽内居中 31 pt 的文字，基线向上 1.5；保留完整行高供换行增长。
  valueSlot: { marginTop: -1.5, marginBottom: 1.5 },

  placeholder: { fontSize: 22, lineHeight: 31, color: colors.placeholder },

  hiddenPlaceholder: { opacity: 0 },

  input: {
    ...StyleSheet.absoluteFill,
    padding: 0,
    margin: 0,
    fontFamily: fontFamilies.latin.medium,
    fontSize: 22,
    lineHeight: 31,
    color: colors.ink,
    includeFontPadding: false,
    letterSpacing: 0,
    textAlignVertical: 'center',
  },
});
