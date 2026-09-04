import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 44,
    justifyContent: 'space-between',
  },
  insetRow: { height: 64, paddingRight: 8 },
  action: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    minHeight: 44,
    justifyContent: 'space-between',
    paddingRight: 8,
  },
  insetAction: { height: 64, paddingLeft: 16 },
  pressed: { opacity: 0.64 },
  label: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontSize: 15,
    letterSpacing: 0,
    lineHeight: 22,
  },
  insetLabel: { fontSize: 16, lineHeight: 24 },
  detailGroup: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  compactDetailGroup: { paddingHorizontal: 8 },
  detail: {
    color: colors.brandText,
    fontFamily: dataFontFamilies.regular,
    fontSize: 13,
    letterSpacing: 0,
    lineHeight: 18,
  },
  insetDetail: { color: colors.brand },
});
