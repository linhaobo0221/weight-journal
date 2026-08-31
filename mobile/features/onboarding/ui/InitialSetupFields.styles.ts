import { StyleSheet } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  targetRow: {
    alignItems: 'center',
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: 56,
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
    fontFamily: dataFontFamilies.medium,
    fontSize: 15,
    letterSpacing: 0,
    lineHeight: 22,
  },
  reminderAction: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    height: 44,
    justifyContent: 'space-between',
    paddingRight: 8,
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
  reminderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 44,
    justifyContent: 'space-between',
  },
  reminderLabel: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontSize: 15,
    letterSpacing: 0,
    lineHeight: 22,
  },
  reminderTime: {
    color: colors.brandText,
    fontFamily: dataFontFamilies.regular,
    fontSize: 13,
    letterSpacing: 0,
    lineHeight: 18,
  },
  reminderTimeValueGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
  },
  unitLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    letterSpacing: 0,
    lineHeight: 22,
  },
  unitRow: {
    alignItems: 'center',
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: 56,
    justifyContent: 'space-between',
  },
  unitValue: {
    color: colors.brandText,
    fontSize: 15,
    letterSpacing: 0,
    lineHeight: 22,
  },
  unitValueGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});
