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
  estimatedBmi: {
    color: colors.textPrimary,
    fontSize: 18,
    lineHeight: 28,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  editLabel: {
    flexShrink: 0,
    color: colors.brand,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  meta: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 4,
  },
  metric: {
    flex: 1,
    justifyContent: 'space-between',
    minWidth: 0,
  },
  metricLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  metrics: {
    flexDirection: 'row',
    gap: 16,
  },
  row: {
    backgroundColor: colors.surface,
    borderColor: colors.editableBorder,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    minHeight: 92,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  rowPressed: {
    opacity: 0.72,
  },
  time: {
    color: colors.textSecondary,
    fontFamily: dataFontFamilies.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  unavailableBmi: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  weight: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontFamily: dataFontFamilies.medium,
    fontSize: 22,
    lineHeight: 28,
  },
  weightUnit: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
});
