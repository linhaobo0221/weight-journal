import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 28,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    height: 48,
  },
  brandName: {
    color: colors.brandText,
    fontSize: 20,
    letterSpacing: 0,
    lineHeight: 28,
  },
  hero: {
    gap: 12,
  },
  headline: {
    color: colors.textPrimary,
    fontSize: 32,
    letterSpacing: -0.5,
    lineHeight: 40,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    letterSpacing: 0,
    lineHeight: 22,
  },
});
