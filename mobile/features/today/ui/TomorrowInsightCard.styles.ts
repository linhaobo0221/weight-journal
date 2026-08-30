import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  action: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    width: '100%',
  },
  caption: {
    color: colors.tabInactiveForeground,
    fontSize: 13,
    lineHeight: 18,
    width: '100%',
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    height: 120,
    padding: 16,
    width: '100%',
  },
  containerPressed: {
    opacity: 0.7,
  },
  content: {
    flex: 1,
    gap: 4,
    height: 88,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconTile: {
    backgroundColor: colors.overnightSubtle,
    borderRadius: 12,
    height: 40,
    width: 40,
  },
  title: {
    color: colors.brandText,
    fontSize: 20,
    letterSpacing: -0.1,
    lineHeight: 28,
    width: '100%',
  },
});
