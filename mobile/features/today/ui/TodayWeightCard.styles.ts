import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

// The four Chinese hero instances override these morning leaves to black (105:532–536).
const morningForeground = '#000000';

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
  action: { fontSize: 12, lineHeight: 18, color: morningForeground, textAlign: 'right' },
  valueRow: { minHeight: 60, flexDirection: 'row', alignItems: 'baseline', gap: spacing.small },
  valueSlot: { width: 124, minHeight: 60, flexShrink: 1, justifyContent: 'center' },
  value: { width: '100%', fontSize: 52, lineHeight: 60, color: morningForeground },
  unitSlot: { width: 30, minHeight: 24, justifyContent: 'center' },
  unit: { fontSize: 16, lineHeight: 24, color: morningForeground },
  hintSlot: { width: 275, maxWidth: '100%', minHeight: 18, justifyContent: 'center' },
  hint: { fontSize: 12, lineHeight: 18, color: morningForeground },
  recordedHint: { color: colors.muted },
  eveningText: { color: colors.white },
  eveningMuted: { color: colors.nightMuted },
  pressed: { backgroundColor: '#FFFFFF12' },
});
