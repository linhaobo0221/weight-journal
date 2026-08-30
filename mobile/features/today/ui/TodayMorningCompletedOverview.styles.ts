import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  body: {
    gap: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  comparisonBadge: {
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  comparisonText: {
    color: colors.decrease,
    fontSize: 12,
    lineHeight: 16,
  },
  contextRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  date: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  eveningAction: {
    backgroundColor: colors.brand,
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  eveningActionPressed: {
    opacity: 0.74,
  },
  eveningActionText: {
    color: colors.white,
    fontSize: 12,
    lineHeight: 16,
  },
  eveningBadge: {
    alignItems: 'center',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  eveningHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  eveningHint: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    width: '100%',
  },
  eveningLabelGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  eveningPrompt: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  eveningTaskCard: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
    borderRadius: 20,
    borderWidth: 1,
    gap: 16,
    padding: 20,
  },
  eveningTimeRange: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  eveningTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  goalChip: {
    alignItems: 'center',
    backgroundColor: colors.tabActiveBackground,
    borderRadius: 999,
    height: 30,
    justifyContent: 'center',
    paddingHorizontal: 10,
    width: 118,
  },
  goalChipText: {
    color: colors.brandText,
    fontSize: 13,
    lineHeight: 18,
  },
  headline: {
    color: colors.textPrimary,
    fontSize: 24,
    letterSpacing: -0.3,
    lineHeight: 32,
  },
  morningBadge: {
    alignItems: 'center',
    backgroundColor: colors.morningSubtle,
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  recordCard: {
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    height: 146,
    overflow: 'hidden',
    padding: 16,
  },
  recordCardPressed: {
    opacity: 0.76,
  },
  recordEditLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  recordHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    height: 44,
  },
  recordMeta: {
    flex: 1,
    gap: 2,
  },
  recordTime: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  recordTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  recordWeight: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 28,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  summaryCard: {
    alignItems: 'center',
    backgroundColor: colors.controlSubtle,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  summaryLabel: {
    color: colors.brandText,
    fontSize: 12,
    lineHeight: 16,
  },
  summaryStats: {
    gap: 4,
  },
  summaryWeight: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 28,
    lineHeight: 34,
  },
  weightPlaceholder: {
    color: colors.textSecondary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 36,
    lineHeight: 44,
  },
  weightPlaceholderUnit: {
    fontFamily: dataFontFamilies.medium,
    fontSize: 22,
    lineHeight: 28,
  },
});
