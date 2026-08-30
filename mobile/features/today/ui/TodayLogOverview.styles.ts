import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 32,
    paddingHorizontal: 24,
  },
  divider: {
    backgroundColor: colors.divider,
    height: 1,
    width: '100%',
  },
  entryButton: {
    backgroundColor: colors.controlSubtle,
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  entryButtonPressed: {
    opacity: 0.74,
  },
  entryButtonText: {
    color: colors.brandText,
    fontSize: 12,
    lineHeight: 16,
  },
  goalCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    gap: 12,
    padding: 16,
  },
  goalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalLabel: {
    color: colors.textPrimary,
    fontSize: 12,
    lineHeight: 16,
  },
  goalProgressFill: {
    backgroundColor: colors.brand,
    height: 4,
    width: 120,
  },
  goalProgressTrack: {
    backgroundColor: colors.controlSubtle,
    borderRadius: 100,
    height: 4,
    overflow: 'hidden',
  },
  goalRemaining: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  recommendation: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  section: {
    gap: 16,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  valueRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weightPlaceholder: {
    color: colors.textSecondary,
    fontFamily: dataFontFamilies.bold,
    fontSize: 36,
    lineHeight: 44,
  },
  weightUnit: {
    fontFamily: dataFontFamilies.medium,
    fontSize: 22,
    lineHeight: 28,
  },
  weightTypeIconSlot: {
    alignItems: 'center',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 36,
  },
});
