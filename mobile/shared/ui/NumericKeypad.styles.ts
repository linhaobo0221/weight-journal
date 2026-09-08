import { StyleSheet } from 'react-native';
import { colors, radii, spacing } from '@/shared/constants/designTokens';
import { numericKeypad } from '@/shared/constants/numericKeypad';

export const styles = StyleSheet.create({
  panel: {
    flexShrink: 0,
    paddingTop: spacing.page,
    paddingHorizontal: spacing.page,
    paddingBottom: 14,
    gap: spacing.regular,
    backgroundColor: colors.paper,
    borderTopLeftRadius: radii.horizon,
    borderTopRightRadius: radii.horizon,
  },

  keys: { width: '100%', gap: numericKeypad.rowGap },

  row: { height: numericKeypad.keyHeight, flexDirection: 'row', gap: numericKeypad.columnGap },
});
