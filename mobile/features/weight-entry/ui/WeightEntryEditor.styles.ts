import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';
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
});
