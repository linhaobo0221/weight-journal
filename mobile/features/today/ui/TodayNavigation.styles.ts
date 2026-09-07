import { StyleSheet } from 'react-native';
import { colors, radii, spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  footer: { paddingHorizontal: spacing.page, backgroundColor: colors.paper },
  bar: {
    minHeight: 64,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: radii.card,
  },
  item: {
    flex: 1,
    maxWidth: 64,
    minHeight: 56,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: radii.button,
  },
  selected: { backgroundColor: colors.peach },
  pressed: { backgroundColor: colors.line },
  disabled: { opacity: 0.45 },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, lineHeight: 18, color: colors.ink, textAlign: 'center' },
});
