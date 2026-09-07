import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';
import { numericKeypad } from '@/shared/constants/numericKeypad';

export const styles = StyleSheet.create({
  key: {
    flex: 1,
    minWidth: 0,
    minHeight: numericKeypad.keyHeight,
    borderRadius: numericKeypad.keyRadius,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  pressable: {
    minHeight: numericKeypad.keyHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  text: {
    fontSize: numericKeypad.fontSize,
    lineHeight: numericKeypad.lineHeight,
    color: colors.ink,
    textAlign: 'center',
  },
  icon: { width: 24, height: 24, justifyContent: 'center', alignItems: 'center' },
  disabled: { opacity: 0.5 },
});
