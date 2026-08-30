import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  selectionIndicator: {
    backgroundColor: colors.tabActiveBackground,
    borderRadius: 16,
    height: 60,
    left: 0,
    position: 'absolute',
    top: 9,
  },
  bar: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'space-between',
    padding: 8,
    width: '100%',
  },
  barFrame: {
    height: 80,
    maxWidth: 361,
    position: 'relative',
    width: '100%',
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 16,
  },
  item: {
    alignItems: 'center',
    borderRadius: 16,
    flex: 1,
    gap: 4,
    height: 60,
    justifyContent: 'center',
    maxWidth: 82,
  },
  shadowLayer: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    bottom: 0,
    boxShadow: '0px -8px 32px -8px rgba(13, 42, 36, 0.12)',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  iconContainer: {
    height: 22,
    position: 'relative',
    width: 22,
  },
  iconLayer: {
    left: 0,
    position: 'absolute',
    top: 0,
  },
  inactiveIconLayer: {
    transform: [{ translateY: 3 }],
  },
  label: {
    left: 0,
    position: 'absolute',
    right: 0,
    textAlign: 'center',
  },
  labelContainer: {
    height: 24,
    position: 'relative',
    width: '100%',
  },
  labelDefault: {
    color: colors.tabInactiveForeground,
    fontSize: 13,
    lineHeight: 18,
    top: 3,
  },
  labelSelected: {
    color: colors.tabActiveForeground,
    fontSize: 16,
    lineHeight: 24,
    top: 0,
  },
});
