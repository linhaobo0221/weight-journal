import { StyleSheet } from 'react-native';

import { colors, radii, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.action,
    borderRadius: radii.button,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: 28,
    paddingVertical: 16,
    width: '100%',
  },
  pressed: { backgroundColor: colors.actionPressed },
  disabled: { backgroundColor: colors.line },
  disabledText: { color: colors.muted },
  label: { width: '100%', minHeight: 24, justifyContent: 'center' },
  text: { ...typography.label, color: colors.white, textAlign: 'center' },
});
