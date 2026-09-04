import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  targetRow: {
    alignItems: 'center',
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
    flexDirection: 'row',
    minHeight: 56,
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  rowPressed: {
    opacity: 0.64,
  },
  targetLabelGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  targetLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    letterSpacing: 0,
    lineHeight: 22,
  },
  targetValueGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  targetValue: {
    color: colors.brandText,
    fontSize: 15,
    letterSpacing: 0,
    lineHeight: 22,
  },
  reminderSection: {
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
    gap: 12,
    paddingBottom: 16,
  },
  reminderTitle: {
    color: colors.textSecondary,
    fontSize: 12,
    letterSpacing: 0,
    lineHeight: 16,
  },
});
