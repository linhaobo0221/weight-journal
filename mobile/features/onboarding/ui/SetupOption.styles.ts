import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

/** Figma optionRow/default and optionRow/selected. */
export const styles = StyleSheet.create({
  option: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.card,
    paddingHorizontal: 15,
    paddingVertical: spacing.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
    backgroundColor: colors.white,
  },
  selected: { borderColor: colors.action, backgroundColor: colors.peach },
  labelBox: { flex: 1, minHeight: 26, justifyContent: 'center' },
  label: { ...typography.label, color: colors.ink },
  indicatorBox: { width: 25, minHeight: 26, justifyContent: 'center' },
  indicator: { fontSize: 18, lineHeight: 25, color: colors.muted, textAlign: 'center' },
  selectedIndicator: { color: colors.action },
});
