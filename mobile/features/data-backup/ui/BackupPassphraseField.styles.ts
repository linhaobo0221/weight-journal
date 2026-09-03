import { Platform, StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  buttonPressed: {
    opacity: 0.55,
  },
  errorText: {
    color: colors.changeText,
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
    // Android's empty-input caret follows the content box, so reserve space with padding.
    height: Platform.OS === 'android' ? undefined : 52,
    includeFontPadding: false,
    lineHeight: 22,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'android' ? 15 : 0,
    textAlignVertical: 'center',
  },
  inputShell: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 52,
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
