import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  backButton: {
    alignItems: 'flex-start',
    height: 56,
    justifyContent: 'center',
    paddingLeft: 8,
    width: 44,
  },
  backButtonPressed: {
    opacity: 0.5,
  },
  backGlyph: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.regular,
    fontSize: 20,
    lineHeight: 24,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 56,
    paddingHorizontal: 16,
  },
  rightSpacer: {
    width: 44,
  },
  title: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
  },
});
