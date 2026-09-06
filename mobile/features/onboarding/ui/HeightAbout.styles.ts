import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    minHeight: 145,
    paddingHorizontal: spacing.card,
    paddingTop: spacing.regular,
    paddingBottom: spacing.medium,
    backgroundColor: colors.sage,
    borderRadius: radii.card,
  },
  titleBox: { minHeight: 26, justifyContent: 'center' },
  title: { fontSize: 15, lineHeight: 21, color: colors.ink },
  formulaBox: { marginTop: spacing.medium, minHeight: 24, justifyContent: 'center' },
  formula: { ...typography.caption, color: colors.ink },
  aboutBox: { marginTop: 13, minHeight: 42, justifyContent: 'center' },
  about: { ...typography.caption, color: colors.muted },
});
