import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  body: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  card: {
    backgroundColor: colors.controlSubtle,
    borderRadius: 20,
    gap: 8,
    padding: 16,
    width: '100%',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
});
