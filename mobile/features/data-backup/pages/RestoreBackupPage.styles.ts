import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingBottom: 16,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  errorCard: {
    backgroundColor: colors.changeSubtle,
    borderRadius: 16,
    padding: 14,
  },
  errorText: {
    color: colors.changeAccent,
    fontSize: 13,
    lineHeight: 20,
  },
  footer: {
    backgroundColor: colors.background,
    paddingBottom: 16,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  formSection: {
    gap: 14,
  },
  introBody: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
  introCard: {
    alignItems: 'flex-start',
    backgroundColor: colors.selectionSubtle,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 13,
    padding: 17,
  },
  introCopy: {
    flex: 1,
    gap: 5,
  },
  introIcon: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  introTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  keyboardLayout: {
    flex: 1,
  },
  previewImage: {
    aspectRatio: 1024 / 1365,
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderRadius: 12,
    borderWidth: 1,
    width: 76,
  },
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  selectionCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 14,
  },
  selectionAction: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 7,
    minHeight: 32,
  },
  selectionActionLabel: {
    color: colors.brand,
    fontSize: 12,
    lineHeight: 18,
  },
  selectionActionPressed: {
    opacity: 0.55,
  },
  selectionCopy: {
    flex: 1,
    gap: 4,
  },
  selectionMeta: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  selectionTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 21,
  },
  successBadge: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderRadius: 18,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  successBadgeText: {
    color: colors.white,
    fontSize: 20,
    lineHeight: 24,
  },
  successBody: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  successCard: {
    alignItems: 'center',
    backgroundColor: colors.selectionSubtle,
    borderRadius: 18,
    gap: 8,
    padding: 22,
  },
  successTitle: {
    color: colors.brandText,
    fontSize: 18,
    lineHeight: 26,
  },
  verifiedSection: {
    gap: 14,
  },
  warningBadge: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  warningBadgeText: {
    color: colors.changeAccent,
    fontSize: 17,
    lineHeight: 20,
  },
  warningBody: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
  warningCard: {
    alignItems: 'flex-start',
    backgroundColor: colors.changeSubtle,
    borderColor: colors.changeAccent,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  warningCopy: {
    flex: 1,
    gap: 5,
  },
  warningTitle: {
    color: colors.changeAccent,
    fontSize: 14,
    lineHeight: 21,
  },
});
