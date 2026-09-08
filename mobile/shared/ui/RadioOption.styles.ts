import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

/** 沿用 Figma optionRow/default 与 optionRow/selected 两种状态。 */
export const styles = StyleSheet.create({
  option: {
    padding: spacing.regular,
    borderRadius: radii.button,
    backgroundColor: colors.white,
  },

  selected: { backgroundColor: colors.peach },

  pressed: { backgroundColor: colors.peach },

  // 外内距 16 + 对齐留白 5 + 文本槽 26 形成默认 68，长标签按行高自然撑开。
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.card,
    paddingVertical: 5,
  },

  outline: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
  },

  selectedOutline: { borderColor: colors.action },

  labelBox: { flex: 1, paddingVertical: 2 },

  label: { ...typography.label, color: colors.ink },

  indicatorBox: { width: 25, paddingVertical: 0.5 },

  indicator: { fontSize: 18, lineHeight: 25, color: colors.muted, textAlign: 'center' },

  selectedIndicator: { color: colors.action },
});
