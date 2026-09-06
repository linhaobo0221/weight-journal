import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
export const styles = StyleSheet.create({
  target: { marginTop: spacing.page },
  info: {
    marginTop: 25,
    minHeight: 135,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingHorizontal: spacing.card,
    paddingTop: 19.5,
    paddingBottom: 20.5,
  },
  infoTitle: { ...typography.label, color: colors.ink },
  infoBody: { ...typography.caption, color: colors.muted, marginTop: 19 },
  skip: { minHeight: 20, justifyContent: 'center', alignItems: 'center' },
  skipText: { ...typography.caption, color: colors.muted },
});
