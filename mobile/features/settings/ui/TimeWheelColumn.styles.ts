import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const TIME_WHEEL_ITEM_HEIGHT = 40;
export const TIME_WHEEL_VERTICAL_PADDING = 80;

export const styles = StyleSheet.create({
  column: {
    height: 200,
    width: 140,
  },
  columnContent: {
    paddingBottom: TIME_WHEEL_VERTICAL_PADDING,
    paddingTop: TIME_WHEEL_VERTICAL_PADDING,
  },
  item: {
    alignItems: 'center',
    height: TIME_WHEEL_ITEM_HEIGHT,
    justifyContent: 'center',
  },
  itemLabel: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.semibold,
    fontSize: 28,
    lineHeight: TIME_WHEEL_ITEM_HEIGHT,
    textAlign: 'center',
  },
});
