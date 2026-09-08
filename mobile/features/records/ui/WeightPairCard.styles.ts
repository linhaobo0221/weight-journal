import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

// Today and history detail override the morning readout leaves to black (105:532 / 137:5888).
const morningForeground = '#000000';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.peach,
    borderRadius: radii.horizon,
    overflow: 'hidden',
  },

  period: {
    paddingHorizontal: spacing.card,
    paddingTop: 14,
    // Figma leaves 24 pt below the BMI line (14 pt padding plus 10 pt unused frame space).
    paddingBottom: 24,
    gap: spacing.micro,
  },

  heading: {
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

  labelSlot: { width: 170, flexShrink: 1, justifyContent: 'center' },

  label: { ...typography.body, color: colors.ink },

  eveningLabel: { lineHeight: 22 },

  actionSlot: { width: 60, justifyContent: 'center' },

  action: { fontSize: 12, lineHeight: 18, color: morningForeground, textAlign: 'right' },

  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.small },

  // Preserve the design's unit position for short readings; longer numbers use their real glyph width.
  valueSlot: { minWidth: 124, flexShrink: 1, justifyContent: 'center' },

  value: { fontSize: 52, lineHeight: 60, color: morningForeground },

  unitSlot: { minWidth: 30, justifyContent: 'center' },

  unit: { fontSize: 16, lineHeight: 24, color: morningForeground },

  hintSlot: { width: 275, maxWidth: '100%', justifyContent: 'center' },

  hint: { fontSize: 12, lineHeight: 18, color: morningForeground },

  recordedHint: { color: colors.muted },

  eveningText: { color: colors.white },

  eveningMuted: { color: colors.nightMuted },

  pressed: { backgroundColor: '#FFFFFF12' },
});
