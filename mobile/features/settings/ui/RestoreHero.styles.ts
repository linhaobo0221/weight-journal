import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.night,
    borderRadius: radii.card,
    paddingTop: spacing.card,
    paddingHorizontal: spacing.card,
    paddingBottom: 12,
  },

  invalidCard: { backgroundColor: colors.errorBackground, paddingBottom: 17 },

  titleSlot: { marginTop: spacing.regular, paddingVertical: 2 },

  invalidTitleSlot: { marginTop: spacing.page },

  title: { fontSize: 26, lineHeight: 37, color: colors.white },

  captionSlot: { marginTop: spacing.medium, paddingVertical: 1.5 },

  invalidCaptionSlot: { marginTop: 14 },

  caption: { ...typography.progress, color: colors.nightMuted },

  invalidCaption: { ...typography.caption, color: colors.error },

  error: { color: colors.error },
});
