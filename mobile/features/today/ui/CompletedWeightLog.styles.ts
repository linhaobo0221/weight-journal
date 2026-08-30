import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 12,
    width: '100%',
  },
  label: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  meta: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: 10,
  },
  row: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    height: 50,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  weight: {
    color: colors.textPrimary,
    flexShrink: 0,
    fontFamily: dataFontFamilies.medium,
    fontSize: 18,
    lineHeight: 22,
  },
});
