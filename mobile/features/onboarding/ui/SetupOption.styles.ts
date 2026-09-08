import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

/** Figma optionRow/default and optionRow/selected. */
export const styles = StyleSheet.create({
  option: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.card,
    padding: spacing.regular,
    borderRadius: radii.button,
    backgroundColor: colors.white,
  },

  selected: { backgroundColor: colors.peach },

  outline: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
  },

  selectedOutline: { borderColor: colors.action },

  labelBox: { flex: 1, height: 26, justifyContent: 'center' },

  label: { ...typography.label, color: colors.ink },

  indicatorBox: { width: 25, height: 26, justifyContent: 'center' },

  indicator: { fontSize: 18, lineHeight: 25, color: colors.muted, textAlign: 'center' },

  selectedIndicator: { color: colors.action },
});
