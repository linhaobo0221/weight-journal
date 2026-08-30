import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  evening: {
    backgroundColor: colors.eveningSubtle,
  },
  morning: {
    backgroundColor: colors.morningSubtle,
  },
});
