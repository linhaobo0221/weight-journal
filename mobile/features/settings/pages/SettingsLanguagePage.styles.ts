import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  content: {
    paddingTop: spacing.small,
    paddingHorizontal: spacing.page,
    paddingBottom: spacing.regular,
  },

  body: { marginTop: spacing.regular, gap: spacing.regular },

  currentCard: {
    paddingHorizontal: spacing.card,
    paddingVertical: spacing.regular,
    gap: 4,
    backgroundColor: colors.peach,
    borderRadius: radii.card,
  },

  // 17 行高在 20 高设计槽居中；名称 36 行高在 38 高槽居中，均保留自然增高。
  currentLabelSlot: { paddingVertical: 1.5 },

  currentLabel: { ...typography.progress, color: colors.muted },

  currentValueSlot: { paddingVertical: 1 },

  currentValue: { fontSize: 26, lineHeight: 36, color: colors.ink },

  feedback: { gap: spacing.regular },

  feedbackVisible: { marginTop: spacing.regular },
});
