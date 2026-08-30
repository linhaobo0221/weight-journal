import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.tabActiveBackground,
    borderRadius: 999,
    height: 30,
    justifyContent: 'center',
    paddingHorizontal: 10,
    width: 118,
  },
  pressed: {
    opacity: 0.64,
  },
  text: {
    color: colors.brandText,
    fontSize: 13,
    lineHeight: 18,
  },
});
