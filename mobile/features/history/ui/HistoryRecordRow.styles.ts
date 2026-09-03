import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  chevronSlot: {
    width: 5,
  },
  differenceChip: {
    alignItems: 'center',
    borderRadius: 999,
    height: 38,
    justifyContent: 'center',
    minWidth: 68,
    paddingHorizontal: 10,
  },
  differenceDecrease: {
    backgroundColor: colors.overnightSubtle,
    color: colors.decreaseText,
  },
  differenceIncrease: {
    backgroundColor: colors.changeSubtle,
    color: colors.changeText,
  },
  differenceNeutral: {
    backgroundColor: colors.surfaceMuted,
    color: colors.textSecondary,
  },
  differenceText: {
    fontFamily: dataFontFamilies.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  listDate: {
    color: colors.textPrimary,
    flex: 1.8,
    fontSize: 13,
    lineHeight: 18,
  },
  listEmptyDifference: {
    flex: 0.72,
  },
  listEmptyWeight: {
    flex: 1,
  },
  listDifference: {
    backgroundColor: 'transparent',
    flex: 0.72,
    fontFamily: dataFontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'right',
  },
  listRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
    borderLeftColor: colors.divider,
    borderLeftWidth: 1,
    borderRightColor: colors.divider,
    borderRightWidth: 1,
    flexDirection: 'row',
    gap: 6,
    height: 52,
    overflow: 'hidden',
    paddingHorizontal: 14,
  },
  listRowFirst: {
    borderTopColor: colors.divider,
    borderTopWidth: 1,
  },
  listRowLast: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  listRowStriped: {
    backgroundColor: colors.surfaceMuted,
  },
  listWeight: {
    color: colors.textPrimary,
    flex: 1,
    fontFamily: dataFontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
  },
  rowPressed: {
    opacity: 0.68,
  },
  selectedDate: {
    flex: 1,
    minWidth: 76,
  },
  selectedDatePrimary: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  selectedDateSecondary: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  selectedMetric: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  selectedMetricItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  selectedMetrics: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 12,
  },
  selectedRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    height: 76,
    overflow: 'hidden',
    paddingHorizontal: 14,
  },
});
