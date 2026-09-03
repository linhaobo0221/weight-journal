import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    minHeight: 48,
  },
  brandGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    flexShrink: 1,
  },
  brandName: {
    flexShrink: 1,
    color: colors.brandText,
    fontSize: 20,
    letterSpacing: 0,
    lineHeight: 28,
  },
  hero: {
    gap: 12,
  },
  languageAction: { alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: 44 },
  languageLabel: {
    color: colors.brandText,
    fontFamily: dataFontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  languagePressed: { opacity: 0.72 },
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
