import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  buttonPressed: {
    opacity: 0.55,
  },
  errorText: {
    color: colors.changeAccent,
    fontSize: 12,
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 8,
  },
  input: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: 15,
    height: 52,
    lineHeight: 22,
    paddingHorizontal: 14,
    paddingVertical: 0,
  },
  inputShell: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  inputShellError: {
    borderColor: colors.changeAccent,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 21,
  },
  visibilityButton: {
    alignItems: 'center',
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
});
