import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1 },

  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.small,
    paddingBottom: spacing.page,
  },

  body: { marginTop: spacing.regular, gap: spacing.regular },

  notice: {
    minHeight: 88,
    paddingHorizontal: spacing.regular,
    paddingVertical: 13,
    gap: 4,
    borderRadius: radii.button,
    backgroundColor: colors.mist,
  },

  noticeTitle: { ...typography.body, color: colors.ink, minHeight: 22 },

  noticeBody: { fontSize: 12, lineHeight: 18, color: colors.muted, minHeight: 36 },

  footer: { marginTop: 14 },
});
