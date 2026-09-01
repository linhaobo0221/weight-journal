import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  backButton: {
    alignItems: 'flex-start',
    height: 56,
    justifyContent: 'center',
    paddingLeft: 8,
    width: 44,
  },
  backButtonDisabled: {
    opacity: 0.35,
  },
  backButtonPressed: {
    opacity: 0.5,
  },
  backButtonLeading: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 20,
    height: 40,
    paddingLeft: 0,
    width: 40,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 56,
    paddingHorizontal: 16,
  },
  containerLeading: {
    gap: 12,
    height: 60,
  },
  rightSpacer: {
    width: 44,
  },
  title: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
  },
  titleLeading: {
    fontSize: 22,
    lineHeight: 30,
    textAlign: 'left',
  },
});
