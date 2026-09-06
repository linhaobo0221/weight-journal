import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    minHeight: 164,
    paddingHorizontal: spacing.card,
    paddingTop: 18,
    paddingBottom: 18,
    backgroundColor: colors.peach,
    borderRadius: radii.card,
  },
  labelBox: { minHeight: 20, justifyContent: 'center' },
  label: { ...typography.progress, color: colors.muted },
  readout: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: spacing.small,
  },
  value: { fontSize: 58, lineHeight: 81, color: colors.ink },
  unit: { fontSize: 20, lineHeight: 28, color: colors.muted },
});
