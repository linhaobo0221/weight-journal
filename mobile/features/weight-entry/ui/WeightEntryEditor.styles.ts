import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';
import { NUMERIC_KEYPAD_MAX_WIDTH } from '@/shared/ui/NumericKeypad.styles';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
  },
  eveningChip: {
    backgroundColor: colors.progressTrack,
  },
  eveningChipText: {
    color: colors.eveningAccent,
  },
  helperText: {
    alignSelf: 'center',
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    maxWidth: NUMERIC_KEYPAD_MAX_WIDTH,
    textAlign: 'center',
    width: '100%',
  },
  helperTextLeftAligned: {
    textAlign: 'left',
  },
  morningChip: {
    backgroundColor: colors.controlSubtle,
  },
  morningChipText: {
    color: colors.brandText,
  },
  periodChip: {
    alignItems: 'center',
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  periodChipText: {
    fontSize: 12,
    lineHeight: 16,
  },
  unit: {
    color: colors.textSecondary,
    fontFamily: dataFontFamilies.medium,
    fontSize: 22,
    lineHeight: 28,
  },
  value: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 48,
    letterSpacing: -1,
    lineHeight: 56,
  },
  valueRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 8,
    height: 56,
    justifyContent: 'center',
    width: '100%',
  },
  valueRowEmpty: {
    alignItems: 'center',
  },
  valuePlaceholder: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
});
