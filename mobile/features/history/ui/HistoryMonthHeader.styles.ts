import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  buttonPressed: {
    opacity: 0.5,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 44,
    justifyContent: 'space-between',
    width: '100%',
  },
  label: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  nextIcon: {
    transform: [{ rotate: '180deg' }],
  },
});
