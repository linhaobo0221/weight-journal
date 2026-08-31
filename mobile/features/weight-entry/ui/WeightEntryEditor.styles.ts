import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
  },
  eveningChip: {
    backgroundColor: colors.progressTrack,
  },
  eveningChipText: {
    color: colors.eveningAccent,
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    width: '100%',
  },
  morningChip: {
    backgroundColor: colors.controlSubtle,
  },
  morningChipText: {
    color: colors.brandText,
  },
  periodChip: {
    alignItems: 'center',
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  periodChipText: {
    fontSize: 12,
    lineHeight: 16,
  },
  unit: {
    color: colors.textSecondary,
    fontFamily: dataFontFamilies.medium,
    fontSize: 22,
    lineHeight: 28,
  },
  value: {
    color: colors.textPrimary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 48,
    letterSpacing: -1,
    lineHeight: 56,
  },
  valueRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 8,
    height: 56,
    justifyContent: 'center',
    width: '100%',
  },
  valueRowEmpty: {
    alignItems: 'center',
  },
  valuePlaceholder: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
});
