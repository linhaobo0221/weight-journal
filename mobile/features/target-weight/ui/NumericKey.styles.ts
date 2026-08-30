import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  animatedContainer: {
    flex: 1,
    height: 63.5,
  },
  backspaceButton: {
    backgroundColor: colors.progressTrack,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
    borderRadius: 16,
    borderWidth: 1,
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
  },
  label: {
    color: colors.numericForeground,
    fontFamily: dataFontFamilies.bold,
    fontSize: 28,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
});
