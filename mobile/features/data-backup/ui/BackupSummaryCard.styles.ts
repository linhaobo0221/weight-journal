import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.selectionSubtle,
    borderRadius: 18,
    gap: 5,
    padding: 16,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 3,
  },
  meta: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  primaryValue: {
    color: colors.brandText,
    fontSize: 15,
    lineHeight: 22,
  },
  statusDot: {
    backgroundColor: colors.brand,
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
});
