import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: 18,
    paddingHorizontal: 24,
    paddingTop: 9,
  },
  disclaimer: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 'auto',
    paddingTop: 24,
    textAlign: 'center',
  },
  hydrationCard: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    marginTop: 22,
    minHeight: 92,
    padding: 16,
  },
  hydrationDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  hydrationTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  mealList: {
    gap: 12,
  },
  mealsSection: {
    gap: 12,
    marginTop: 22,
  },
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  summaryCard: {
    backgroundColor: colors.controlSubtle,
    borderRadius: 20,
    gap: 8,
    minHeight: 132,
    padding: 18,
  },
  summaryDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  summaryMeta: {
    color: colors.brandText,
    fontSize: 12,
    lineHeight: 16,
  },
  summaryTitle: {
    color: colors.textPrimary,
    fontSize: 24,
    letterSpacing: -0.3,
    lineHeight: 32,
  },
});
