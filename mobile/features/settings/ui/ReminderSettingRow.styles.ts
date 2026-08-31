import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  label: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 64,
    justifyContent: 'space-between',
    paddingRight: 8,
  },
  time: {
    color: colors.brand,
    fontFamily: dataFontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  timeAction: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    height: 64,
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 8,
  },
  timeActionPressed: {
    opacity: 0.64,
  },
  timeValueGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
});
