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
});
