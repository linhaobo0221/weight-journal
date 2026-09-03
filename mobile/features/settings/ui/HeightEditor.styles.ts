import { StyleSheet } from 'react-native';
import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 12 },
  label: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  valueRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 56,
  },
  value: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.medium,
    fontSize: 48,
    lineHeight: 56,
  },
  emptyValue: { color: colors.textSecondary },
  unit: {
    color: colors.textSecondary,
    fontFamily: dataFontFamilies.medium,
    fontSize: 22,
    lineHeight: 28,
  },
  privacy: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, textAlign: 'center' },
  keypad: { width: '100%' },
});
