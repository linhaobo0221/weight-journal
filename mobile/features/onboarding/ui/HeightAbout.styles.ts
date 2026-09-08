import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.card,
    paddingTop: spacing.regular,
    paddingBottom: spacing.medium,
    backgroundColor: colors.sage,
    borderRadius: radii.card,
  },

  titleBox: { paddingVertical: 2.5, justifyContent: 'center' },

  title: { fontSize: 15, lineHeight: 21, color: colors.ink },

  formulaBox: { marginTop: spacing.medium, paddingVertical: 3, justifyContent: 'center' },

  formula: { ...typography.caption, color: colors.ink },

  aboutBox: { marginTop: 13, paddingVertical: 3, justifyContent: 'center' },

  about: { ...typography.caption, color: colors.muted },
});
