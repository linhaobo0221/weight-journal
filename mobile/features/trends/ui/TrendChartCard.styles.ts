import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderColor: colors.divider,
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    padding: 16,
    width: '100%',
  },
  chartArea: {
    height: 160,
    overflow: 'hidden',
    width: '100%',
  },
  comparison: {
    flexShrink: 0,
    fontSize: 13,
    lineHeight: 18,
  },
  comparisonDecrease: {
    color: colors.decreaseText,
  },
  comparisonIncrease: {
    color: colors.changeText,
  },
  comparisonNeutral: {
    color: colors.textSecondary,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  legendItems: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  legendLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  legendRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  period: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  recordCount: {
    color: colors.textSecondary,
    flexShrink: 0,
    fontSize: 13,
    lineHeight: 18,
  },
});
