import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  // 页尾留白来自按钮底部到安全区的 28 pt；正文变高先消耗中间剩余空间。
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingTop: spacing.small,
    paddingHorizontal: spacing.page,
    paddingBottom: 28,
    gap: spacing.regular,
  },

  body: { marginTop: spacing.regular, gap: spacing.medium },

  requirementsSlot: { paddingVertical: 2 },

  requirements: { ...typography.caption, color: colors.muted },

  invalidRequirements: { color: colors.error },
});
