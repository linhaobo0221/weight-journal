import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  actionBody: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  actionCard: {
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    overflow: 'hidden',
    padding: 16,
  },
  actionCardPressed: {
    opacity: 0.72,
  },
  actionCopy: {
    flex: 1,
    gap: 6,
  },
  actionFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  actionLabel: {
    color: colors.brand,
    fontSize: 13,
    lineHeight: 20,
  },
  actionTitle: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  content: {
    gap: 14,
    paddingBottom: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 2,
  },
  iconBadge: {
    alignItems: 'center',
    backgroundColor: colors.selectionSubtle,
    borderRadius: 14,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  localBody: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
  localCard: {
    alignItems: 'flex-start',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 11,
    marginTop: 2,
    padding: 16,
  },
  localCopy: {
    flex: 1,
    gap: 5,
  },
  localDot: {
    backgroundColor: colors.brand,
    borderRadius: 5,
    height: 10,
    marginTop: 6,
    width: 10,
  },
  localTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 21,
  },
  legalLink: {
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    marginTop: 4,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  legalLinkLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textDecorationLine: 'underline',
  },
  legalLinkPressed: {
    opacity: 0.6,
  },
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
});
