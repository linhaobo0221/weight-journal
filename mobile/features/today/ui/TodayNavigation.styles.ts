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
    width: 64,
    flexShrink: 1,
    minHeight: 56,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: radii.button,
  },
  selected: { backgroundColor: colors.peach },
  pressed: { backgroundColor: colors.line },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  labelSlot: { width: '100%', minHeight: 18, justifyContent: 'center' },
  label: { fontSize: 12, lineHeight: 18, color: colors.ink, textAlign: 'center' },
});
