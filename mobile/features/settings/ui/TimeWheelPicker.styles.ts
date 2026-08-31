import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  columns: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  picker: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    height: 200,
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  selectionIndicator: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    height: 40,
    left: 16,
    position: 'absolute',
    right: 16,
    top: 80,
  },
  separator: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.semibold,
    fontSize: 28,
    height: 40,
    lineHeight: 40,
    textAlign: 'center',
    width: 24,
  },
});
