import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.tabActiveBackground,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    height: 30,
    justifyContent: 'center',
    maxWidth: '100%',
    paddingHorizontal: 10,
  },
  chipText: {
    color: colors.brandText,
    fontSize: 13,
    lineHeight: 18,
  },
  container: {
    alignItems: 'center',
    gap: 16,
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    width: '100%',
  },
});
