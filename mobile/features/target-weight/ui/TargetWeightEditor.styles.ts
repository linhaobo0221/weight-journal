import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.tabActiveBackground,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    height: 30,
    justifyContent: 'center',
    maxWidth: '100%',
    paddingHorizontal: 10,
  },
  chipText: {
    color: colors.brandText,
    fontSize: 13,
    lineHeight: 18,
  },
  container: {
    alignItems: 'center',
    gap: 16,
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    width: '100%',
  },
  targetRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 8,
    height: 56,
    justifyContent: 'center',
    width: '100%',
  },
  targetRowEmpty: {
    alignItems: 'center',
  },
  targetPlaceholder: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
  targetUnit: {
    color: colors.textSecondary,
    fontFamily: dataFontFamilies.medium,
    fontSize: 22,
    lineHeight: 28,
  },
  targetValue: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 48,
    letterSpacing: -1,
    lineHeight: 56,
  },
});
