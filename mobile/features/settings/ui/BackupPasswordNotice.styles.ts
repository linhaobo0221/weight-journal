import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingTop: 17,
    paddingHorizontal: spacing.card,
    paddingBottom: 15,
    gap: spacing.small,
  },

  errorCard: { backgroundColor: colors.errorBackground },

  titleSlot: { paddingVertical: 1 },

  title: { ...typography.label, color: colors.ink },

  message: { fontSize: 13, lineHeight: 20, color: colors.muted },

  errorText: { color: colors.error },
});
