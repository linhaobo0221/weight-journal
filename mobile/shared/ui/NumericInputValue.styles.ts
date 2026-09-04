import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  row: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 8,
    height: 56,
    justifyContent: 'center',
    width: '100%',
  },
  emptyRow: { alignItems: 'center' },
  placeholder: { color: colors.textSecondary, fontSize: 16, lineHeight: 24 },
  unit: {
    color: colors.textSecondary,
    fontFamily: dataFontFamilies.medium,
    fontSize: 22,
    lineHeight: 28,
  },
  value: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 48,
    letterSpacing: -1,
    lineHeight: 56,
  },
});
