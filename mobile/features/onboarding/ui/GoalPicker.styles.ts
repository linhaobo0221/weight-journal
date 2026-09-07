import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    minHeight: 145,
    borderRadius: radii.horizon,
    backgroundColor: colors.peach,
    paddingTop: 18,
    paddingHorizontal: spacing.card,
    paddingBottom: 14,
  },
  heading: { minHeight: 24, justifyContent: 'center' },
  label: {
    ...typography.body,
    color: colors.muted,
    flexShrink: 1,
    textAlign: 'left',
  },
  readout: { marginTop: 10 },
  ruler: { marginTop: spacing.small, alignSelf: 'stretch' },
});
