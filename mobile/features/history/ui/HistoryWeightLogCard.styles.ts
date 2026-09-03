import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  bmiRow: {
    alignItems: 'center',
    columnGap: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 4,
  },
  estimatedBmi: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  container: {
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
    minHeight: 164,
    padding: 14,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  headerCopy: {
    flex: 1,
  },
  helper: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  meta: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  weight: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 28,
    letterSpacing: -0.2,
    lineHeight: 36,
  },
});
