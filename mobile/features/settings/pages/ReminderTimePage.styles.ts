import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: 20,
    paddingBottom: 20,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  currentTime: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 32,
    letterSpacing: -0.5,
    lineHeight: 40,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    paddingBottom: 16,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 20,
    letterSpacing: -0.1,
    lineHeight: 28,
  },
  recommendation: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  timeCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  timeLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
});
