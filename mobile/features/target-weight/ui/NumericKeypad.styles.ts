import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  backspaceKey: {
    backgroundColor: colors.progressTrack,
  },
  backspaceLabel: {
    color: colors.tabInactiveForeground,
    fontSize: 20,
    letterSpacing: -0.1,
    lineHeight: 28,
  },
  container: {
    alignSelf: 'center',
    gap: 10,
    maxWidth: 345,
    width: '100%',
  },
  key: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    height: 63.5,
    justifyContent: 'center',
  },
  keyLabel: {
    color: colors.numericForeground,
    fontFamily: dataFontFamilies.bold,
    fontSize: 28,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  keyPressed: {
    opacity: 0.68,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    height: 63.5,
  },
});
