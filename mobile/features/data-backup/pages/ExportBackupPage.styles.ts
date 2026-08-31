import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  allowedBadge: {
    backgroundColor: colors.selectionSubtle,
  },
  allowedBadgeText: {
    color: colors.brand,
    fontSize: 16,
    lineHeight: 20,
  },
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
  forbiddenBadge: {
    backgroundColor: colors.changeSubtle,
  },
  forbiddenBadgeText: {
    color: colors.changeAccent,
    fontSize: 17,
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
  hint: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  introBody: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
  introCard: {
    alignItems: 'center',
    backgroundColor: colors.selectionSubtle,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 13,
    padding: 14,
  },
  introIcon: {
    borderRadius: 14,
    height: 48,
    overflow: 'hidden',
    width: 48,
  },
  keyboardLayout: {
    flex: 1,
  },
  previewHint: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
  },
  previewImage: {
    alignSelf: 'center',
    aspectRatio: 1024 / 1365,
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderRadius: 18,
    borderWidth: 1,
    width: 220,
  },
  previewSection: {
    gap: 14,
    marginTop: 2,
  },
  ruleBadge: {
    alignItems: 'center',
    borderRadius: 14,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  ruleBody: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
  ruleCopy: {
    flex: 1,
    gap: 4,
  },
  ruleDivider: {
    backgroundColor: colors.divider,
    height: 1,
    marginLeft: 50,
  },
  ruleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
  },
  rulesCard: {
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderRadius: 18,
    borderWidth: 1,
    gap: 15,
    padding: 16,
  },
  ruleTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 21,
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
    fontSize: 18,
    lineHeight: 26,
    marginTop: 2,
  },
  successCard: {
    alignItems: 'center',
    backgroundColor: colors.selectionSubtle,
    borderRadius: 16,
    padding: 13,
  },
  successText: {
    color: colors.brandText,
    fontSize: 13,
    lineHeight: 20,
  },
});
