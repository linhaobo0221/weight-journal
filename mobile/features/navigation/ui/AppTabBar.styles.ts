import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, radii, spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  footer: { paddingHorizontal: spacing.page, backgroundColor: colors.paper },

  bar: {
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
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: radii.button,
  },

  indicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: radii.button,
    backgroundColor: colors.peach,
  },

  pressed: { backgroundColor: colors.line },

  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },

  labelSlot: { width: '100%', justifyContent: 'center' },

  label: { fontSize: 12, lineHeight: 18, color: colors.ink, textAlign: 'center' },
});

export function indicatorWidth(width: number): ViewStyle {
  return { width };
}
