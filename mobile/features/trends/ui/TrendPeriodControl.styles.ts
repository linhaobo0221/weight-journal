import { StyleSheet, type ViewStyle } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  control: {
    padding: 4,
    flexDirection: 'row',
    gap: 4,
    backgroundColor: colors.line,
    borderRadius: 20,
  },
  option: {
    flex: 1,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  label: { fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center' },
  labelSlot: { paddingVertical: 1 },
  selected: { color: colors.white },
  indicator: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    borderRadius: 16,
    backgroundColor: colors.night,
  },
});

export function indicatorWidth(width: number): ViewStyle {
  return { width };
}
