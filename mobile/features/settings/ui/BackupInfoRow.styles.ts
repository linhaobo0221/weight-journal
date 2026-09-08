import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';
import { styles as rowStyles } from './SettingsRow.styles';

export const styles = StyleSheet.create({
  row: { ...rowStyles.row, backgroundColor: colors.white },

  labelSlot: rowStyles.labelSlot,

  valueSlot: rowStyles.valueSlot,

  label: rowStyles.label,

  value: rowStyles.value,
});
