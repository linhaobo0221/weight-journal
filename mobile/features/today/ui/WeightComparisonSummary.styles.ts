import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: '0px 8px 24px -4px rgba(13, 42, 36, 0.06)',
    height: 136,
    justifyContent: 'space-between',
    padding: 12,
  },
  containerWithWrappedNote: {
    height: 'auto',
    minHeight: 136,
    rowGap: 8,
  },
  formula: {
    color: colors.tabInactiveForeground,
    fontSize: 12,
    letterSpacing: 0.2,
    lineHeight: 16,
    width: '100%',
  },
  metric: {
    borderRadius: 12,
    flex: 1,
    gap: 1,
    minHeight: 84,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  metricEnglish: {
    paddingHorizontal: 8,
  },
  metricHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    height: 18,
    width: '100%',
  },
  metricHeaderEnglish: {
    gap: 4,
  },
  metricLabel: {
    color: colors.tabInactiveForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  metricLabelEnglish: {
    fontSize: 12,
  },
  metrics: {
    flexDirection: 'row',
    gap: 8,
    minHeight: 84,
    width: '100%',
  },
  metricValue: {
    fontFamily: dataFontFamilies.medium,
    fontSize: 20,
    letterSpacing: -0.1,
    lineHeight: 28,
    width: '100%',
  },
  metricValueSlot: {
    height: 28,
    justifyContent: 'center',
    width: '100%',
  },
  note: {
    color: colors.tabInactiveForeground,
    fontSize: 12,
    height: 18,
    letterSpacing: 0.2,
    lineHeight: 16,
    overflow: 'hidden',
    width: '100%',
  },
  wrappedNote: {
    height: 'auto',
  },
  metricDecrease: {
    backgroundColor: colors.overnightSubtle,
  },
  metricIncrease: {
    backgroundColor: colors.changeSubtle,
  },
  metricNeutral: {
    backgroundColor: colors.surfaceMuted,
  },
  valueDecrease: {
    color: colors.decreaseText,
  },
  valueIncrease: {
    color: colors.changeText,
  },
  valueNeutral: {
    color: colors.textSecondary,
  },
});
