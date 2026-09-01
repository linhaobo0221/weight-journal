import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.action,
    borderRadius: 16,
    height: 52,
    justifyContent: 'center',
    width: '100%',
  },
  buttonDisabled: {
    opacity: 0.48,
  },
  buttonDanger: {
    backgroundColor: colors.changeAccent,
  },
  buttonPressed: {
    opacity: 0.82,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 16,
    letterSpacing: 0,
    lineHeight: 24,
  },
});
