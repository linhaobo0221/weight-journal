import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    paddingTop: 12,
    paddingHorizontal: spacing.card,
    paddingBottom: 11,
    borderRadius: radii.card,
    backgroundColor: colors.white,
  },

  heading: { flexDirection: 'row', alignItems: 'flex-start' },

  label: {
    ...typography.body,
    color: colors.muted,
    flex: 1,
    paddingVertical: 1,
    marginTop: 6,
  },

  valueSlot: { width: 150, maxWidth: '55%', paddingVertical: 0.5 },

  value: { ...typography.statement, color: colors.ink, textAlign: 'right' },

  trackSlot: { marginTop: 13 },

  contextSlot: { marginTop: 10, paddingVertical: 2 },

  context: { ...typography.caption, color: colors.muted },
});
