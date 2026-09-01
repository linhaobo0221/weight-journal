import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.changeSubtle,
    borderRadius: 16,
    padding: 14,
  },
  message: {
    color: colors.changeText,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
});
