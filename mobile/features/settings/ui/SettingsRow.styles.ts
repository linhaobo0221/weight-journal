import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.regular,
    gap: spacing.small,
    borderRadius: 16,
  },

  pressed: { backgroundColor: colors.peach },

  // 24 高文本槽在 28 高内区居中，按 20 行高折算为上下各 4；默认行共 60。
  labelSlot: { flex: 1, paddingVertical: 4 },

  valueSlot: { width: 95, flexShrink: 1, paddingVertical: 4 },

  // 导航提示独立占位，给当前值保留原有宽度；临时禁用时也不挤动文字。
  chevronSlot: { flexShrink: 0 },

  label: { ...typography.body, color: colors.ink },

  value: { ...typography.body, color: colors.muted, textAlign: 'right' },

  chevron: { ...typography.body, color: colors.muted },
});
