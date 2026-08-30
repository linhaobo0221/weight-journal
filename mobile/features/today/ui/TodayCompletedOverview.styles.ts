import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  body: {
    gap: 20,
    paddingHorizontal: 24,
    paddingTop: 12,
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
});
