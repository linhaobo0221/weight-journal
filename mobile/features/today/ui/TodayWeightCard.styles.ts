import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: { backgroundColor: colors.peach, borderRadius: radii.horizon, overflow: 'hidden' },
  period: {
    minHeight: 144,
    paddingHorizontal: spacing.card,
    paddingVertical: 14,
    gap: spacing.micro,
  },
  heading: {
    minHeight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  labelRow: {
    width: 210,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  labelSlot: { width: 170, flexShrink: 1, minHeight: 22, justifyContent: 'center' },
  label: { ...typography.body, color: colors.ink },
  eveningLabel: { lineHeight: 22 },
  actionSlot: { width: 60, minHeight: 22, justifyContent: 'center' },
  action: { fontSize: 12, lineHeight: 18, color: colors.action, textAlign: 'right' },
  valueRow: { minHeight: 60, flexDirection: 'row', alignItems: 'baseline', gap: spacing.small },
  value: { fontSize: 52, lineHeight: 60, color: colors.ink, minWidth: 124, flexShrink: 1 },
  unit: { minWidth: 30, fontSize: 16, lineHeight: 24, color: colors.muted },
  hint: { maxWidth: 275, fontSize: 12, lineHeight: 18, color: colors.muted },
  eveningText: { color: colors.white },
  eveningMuted: { color: colors.nightMuted },
  pressed: { backgroundColor: '#FFFFFF12' },
});
