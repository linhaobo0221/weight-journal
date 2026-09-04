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
  emphasizedContainer: { gap: 4 },
  label: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  emphasizedLabel: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
  labelSelected: { color: colors.brand },
  emphasizedSelectedLabel: { fontSize: 16, lineHeight: 24 },
  option: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
  },
  emphasizedOption: { height: 36 },
  optionPressed: { opacity: 0.72 },
  emphasizedPressed: { opacity: 0.7 },
  optionSelected: { backgroundColor: colors.controlSubtle },
});
