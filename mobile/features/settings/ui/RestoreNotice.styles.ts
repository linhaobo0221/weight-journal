import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    backgroundColor: colors.white,
    paddingTop: 17,
    paddingHorizontal: spacing.card,
    gap: spacing.small,
  },

  // 留白来自各节点最末文字实际基线到卡片底边，不用卡片高度裁切三语正文。
  selection: { paddingBottom: 55 },

  confirmation: { paddingBottom: 35 },

  error: { paddingBottom: 23 },

  waiting: { paddingBottom: 35 },

  errorCard: { backgroundColor: colors.errorBackground },

  titleSlot: { paddingVertical: 1 },

  title: { ...typography.label, color: colors.ink },

  message: { fontSize: 13, lineHeight: 20, color: colors.muted },

  errorText: { color: colors.error },
});
