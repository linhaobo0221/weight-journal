import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  content: { paddingTop: spacing.small, paddingHorizontal: spacing.page, gap: spacing.regular },

  body: { gap: spacing.regular },

  options: { gap: spacing.small },

  conversionSlot: { paddingVertical: 2 },

  conversion: { ...typography.caption, color: colors.muted, textAlign: 'center' },

  notice: {
    padding: spacing.card,
    gap: spacing.optionGap,
    backgroundColor: colors.white,
    borderRadius: radii.card,
  },

  noticeTitleSlot: { paddingVertical: 0.5 },

  noticeTitle: { fontSize: 15, lineHeight: 21, color: colors.ink },

  noticeBody: { fontSize: 14, lineHeight: 22, color: colors.muted },
});
