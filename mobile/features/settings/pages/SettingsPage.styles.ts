import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  content: {
    gap: 13,
    paddingBottom: 4,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  controlBody: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: 4,
  },
  divider: {
    backgroundColor: colors.divider,
    height: 1,
    marginHorizontal: 16,
  },
  editGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  editLabel: {
    color: colors.brand,
    fontSize: 13,
    lineHeight: 18,
  },
  goalCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    gap: 10,
    minHeight: 140,
    overflow: 'hidden',
    padding: 16,
  },
  goalCardPressed: {
    opacity: 0.72,
  },
  goalCardUnset: {
    minHeight: 120,
  },
  goalEmptyHint: {
    color: colors.brandText,
    fontSize: 13,
    lineHeight: 20,
  },
  goalFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalMeta: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  goalTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  goalValue: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  goalValues: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  privacyCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    flexDirection: 'row',
    height: 64,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  privacyCardPressed: {
    opacity: 0.72,
  },
  privacyValue: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  progressFill: {
    backgroundColor: colors.brand,
    borderRadius: 2,
    height: 4,
  },
  progressTrack: {
    backgroundColor: colors.progressTrack,
    borderRadius: 2,
    height: 4,
    overflow: 'hidden',
    width: '100%',
  },
  scrollView: {
    backgroundColor: colors.background,
    flex: 1,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    lineHeight: 30,
    marginTop: 2,
  },
  settingLabel: {
    flexShrink: 1,
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  settingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 56,
    gap: 12,
    paddingVertical: 8,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  settingRowPressed: {
    opacity: 0.72,
  },
  settingValue: {
    flexShrink: 1,
    textAlign: 'right',
    color: colors.brand,
    fontSize: 13,
    lineHeight: 18,
  },
  settingValueGroup: {
    flexShrink: 1,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  settingsCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    overflow: 'hidden',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
});
