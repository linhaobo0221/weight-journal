import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  body: {
    gap: 16,
    paddingHorizontal: 24,
  },
  content: {
    paddingBottom: 24,
  },
  goalChip: {
    alignItems: 'center',
    backgroundColor: colors.controlSubtle,
    borderRadius: 999,
    height: 30,
    justifyContent: 'center',
    paddingHorizontal: 10,
    width: 118,
  },
  goalText: {
    color: colors.brand,
    fontSize: 13,
    lineHeight: 18,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  scrollView: {
    backgroundColor: colors.background,
    flex: 1,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  transitionContent: {
    gap: 16,
  },
  transitionViewport: {
    overflow: 'hidden',
  },
});
