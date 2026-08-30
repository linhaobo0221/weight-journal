import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  chevronSpacer: {
    width: 5,
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    height: 40,
    paddingHorizontal: 14,
  },
  dateLabel: {
    color: colors.textSecondary,
    flex: 1.8,
    fontSize: 12,
    lineHeight: 18,
  },
  differenceLabel: {
    color: colors.textSecondary,
    flex: 0.72,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
  },
  weightLabel: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
  },
});
