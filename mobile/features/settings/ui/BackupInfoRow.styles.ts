import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';
import { styles as rowStyles } from './SettingsRow.styles';

export const styles = StyleSheet.create({
  row: { ...rowStyles.row, backgroundColor: colors.white },

  // 只读信息按内容分配两列空间，避免短标签占满左侧后把恢复要求挤成多行。
  labelSlot: {
    flexShrink: 1,
    paddingVertical: 4,
  },

  valueSlot: {
    flexGrow: 1,
    flexShrink: 1,
    paddingVertical: 4,
  },

  label: rowStyles.label,

  value: rowStyles.value,
});
