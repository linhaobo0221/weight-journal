import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  chartArea: {
    height: 48,
    marginTop: 2,
    overflow: 'hidden',
    width: '100%',
  },
  container: {
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: '0px 8px 24px -4px rgba(13, 42, 36, 0.05)',
    minHeight: 166,
    paddingHorizontal: 14,
    paddingVertical: 12,
    width: '100%',
  },
  containerWithoutDescription: {
    minHeight: 132,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 5,
    width: '100%',
  },
  labelColumn: {
    alignItems: 'center',
    flex: 1,
    gap: 1,
  },
  labelsRow: {
    flexDirection: 'row',
    width: '100%',
  },
  stageLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 15,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 22,
  },
  valueLabel: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 18,
  },
});
