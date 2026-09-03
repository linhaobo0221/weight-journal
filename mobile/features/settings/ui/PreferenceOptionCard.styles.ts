import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: 'transparent',
    borderRadius: 16,
    borderWidth: 2,
    flexDirection: 'row',
    minHeight: 72,
    justifyContent: 'space-between',
    overflow: 'hidden',
    paddingHorizontal: 18,
    paddingVertical: 8,
    width: '100%',
  },
  copy: { flex: 1, gap: 2, marginRight: 12 },
  description: { color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  cardPressed: {
    opacity: 0.76,
  },
  cardSelected: {
    backgroundColor: colors.selectionSubtle,
    borderColor: colors.brand,
  },
  check: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  checkmark: {
    color: colors.white,
    fontFamily: dataFontFamilies.medium,
    fontSize: 14,
    lineHeight: 16,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 18,
    lineHeight: 26,
  },
  labelSelected: {
    color: colors.brand,
  },
  radio: {
    borderColor: colors.textSecondary,
    borderRadius: 12,
    borderWidth: 1.5,
    height: 24,
    width: 24,
  },
  rightSide: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  symbol: {
    color: colors.textSecondary,
    fontSize: 18,
    lineHeight: 26,
  },
  symbolSelected: {
    color: colors.brand,
  },
});
