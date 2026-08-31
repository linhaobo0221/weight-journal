import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    borderColor: colors.brand,
    borderRadius: 14,
    borderWidth: 1.5,
    flex: 1,
    height: 48,
    justifyContent: 'center',
  },
  actionLabel: {
    color: colors.brand,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  actionPressed: {
    backgroundColor: colors.controlSubtle,
    opacity: 0.78,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  content: {
    gap: 16,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  deleteButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    minHeight: 44,
  },
  deleteDisabled: {
    opacity: 0.5,
  },
  deleteLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  deletePressed: {
    opacity: 0.6,
  },
  noteBody: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 20,
  },
  noteCard: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    minHeight: 80,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  noteTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    backgroundColor: colors.background,
    flex: 1,
  },
});
