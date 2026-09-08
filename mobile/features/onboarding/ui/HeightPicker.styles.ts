import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.card,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: colors.white,
    borderRadius: radii.card,
  },

  heading: {
    width: 210,
    maxWidth: '100%',
    height: 24,
    justifyContent: 'center',
  },

  label: { ...typography.body, color: colors.muted, flexShrink: 1 },

  readout: { marginTop: spacing.section },

  ruler: { marginTop: 25 },
});
