import { StyleSheet, type ViewStyle } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  control: { flexDirection: 'row', padding: 4, borderRadius: 18, backgroundColor: colors.white },

  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    borderRadius: 14,
  },

  indicator: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    borderRadius: 14,
    backgroundColor: colors.peach,
  },

  evening: { backgroundColor: colors.mist },

  pressed: { backgroundColor: colors.line },

  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },

  labelSlot: { flexShrink: 1, paddingVertical: 2 },

  label: { fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center' },

  selected: { color: colors.ink },
});

export function indicatorWidth(width: number): ViewStyle {
  return { width };
}
