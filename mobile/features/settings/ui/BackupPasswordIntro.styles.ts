import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.peach,
    borderRadius: radii.card,
    paddingTop: spacing.regular,
    paddingHorizontal: spacing.card,
    paddingBottom: 15,
  },

  mismatchCard: { paddingBottom: spacing.regular, gap: 10 },

  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.card },

  titleSlot: { flex: 1, paddingVertical: 1 },

  title: { fontSize: 22, lineHeight: 32, color: colors.ink },

  brand: { marginTop: 4 },

  captionSlot: { paddingVertical: 1.5 },

  caption: { ...typography.caption, color: colors.muted },

  mismatchCaption: { ...typography.progress },
});
