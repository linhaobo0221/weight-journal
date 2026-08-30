import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.switchOff,
    borderRadius: 16,
    flexDirection: 'row',
    height: 44,
    padding: 4,
    width: '100%',
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  labelSelected: {
    color: colors.brand,
  },
  option: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
  },
  optionPressed: {
    opacity: 0.72,
  },
  optionSelected: {
    backgroundColor: colors.controlSubtle,
  },
});
