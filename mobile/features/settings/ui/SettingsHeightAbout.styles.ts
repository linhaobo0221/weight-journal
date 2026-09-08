import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    padding: spacing.card,
    gap: spacing.small,
    borderRadius: radii.card,
    backgroundColor: colors.peach,
  },

  titleSlot: { paddingVertical: 1 },

  title: { ...typography.label, color: colors.ink },

  body: { fontSize: 14, lineHeight: 22, color: colors.ink },

  effect: { fontSize: 13, lineHeight: 20, color: colors.muted },
});
