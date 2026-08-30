import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 4,
    height: 44,
    padding: 4,
    width: '100%',
  },
  label: {
    textAlign: 'center',
  },
  labelDefault: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  labelSelected: {
    color: colors.brand,
    fontSize: 16,
    lineHeight: 24,
  },
  option: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    height: 36,
    justifyContent: 'center',
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionSelected: {
    backgroundColor: colors.background,
  },
});
