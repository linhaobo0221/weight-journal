import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingBottom: 22,
    paddingHorizontal: 32,
  },
  caption: {
    color: colors.textSecondary,
    fontSize: 12,
    letterSpacing: 0,
    lineHeight: 16,
    textAlign: 'center',
  },
});
