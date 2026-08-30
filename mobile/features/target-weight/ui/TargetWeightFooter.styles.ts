import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  caption: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  container: {
    backgroundColor: colors.background,
    gap: 16,
    paddingBottom: 22,
    paddingHorizontal: 24,
  },
});
