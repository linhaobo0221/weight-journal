import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  target: { marginTop: spacing.page },

  info: {
    marginTop: 25,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingHorizontal: spacing.card,
    paddingTop: 17,
    paddingBottom: 15,
  },

  infoTitleBox: { paddingVertical: 2.5, justifyContent: 'center' },

  infoTitle: { ...typography.label, color: colors.ink },

  infoBodyBox: { marginTop: 11, paddingVertical: 5.5, justifyContent: 'center' },

  infoBody: { ...typography.caption, color: colors.muted },

  skip: { height: 20, justifyContent: 'center', alignItems: 'center' },

  skipText: { ...typography.caption, color: colors.muted },
});
