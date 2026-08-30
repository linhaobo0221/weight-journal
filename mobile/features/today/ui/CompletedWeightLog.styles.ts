import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  action: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 0,
    gap: 7,
  },
  container: {
    gap: 12,
    width: '100%',
  },
  editLabel: {
    color: colors.brand,
    fontSize: 13,
    lineHeight: 18,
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
    backgroundColor: colors.surface,
    borderColor: colors.editableBorder,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    height: 50,
    justifyContent: 'space-between',
    overflow: 'hidden',
    paddingLeft: 16,
    paddingRight: 14,
  },
  rowPressed: {
    opacity: 0.72,
  },
  weight: {
    color: colors.textPrimary,
    flexShrink: 0,
    fontFamily: dataFontFamilies.medium,
    fontSize: 18,
    lineHeight: 22,
  },
});
