import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    borderRadius: 16,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  badgeText: {
    fontSize: 15,
    lineHeight: 22,
  },
  breakfastText: {
    color: colors.morningAccent,
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    height: 88,
    padding: 14,
    width: '100%',
  },
  content: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  dinnerText: {
    color: colors.eveningAccent,
  },
  lunchBadge: {
    backgroundColor: colors.controlSubtle,
  },
  lunchText: {
    color: colors.brandText,
  },
  menu: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  warmBadge: {
    backgroundColor: colors.tabActiveBackground,
  },
});
