import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.peach,
    borderRadius: radii.card,
    paddingHorizontal: spacing.card,
    paddingTop: 14,
    paddingBottom: 16.5,
  },

  labelSlot: { paddingVertical: 1.5 },

  label: { ...typography.progress, color: colors.muted },

  // 59 行高在原 58 文本框居中，数值文字实际顶边为 36.5。
  readout: {
    marginTop: 2.5,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    columnGap: spacing.page,
    rowGap: spacing.small,
  },

  amount: { flexDirection: 'row', alignItems: 'flex-end' },

  // 单位起点距数值起点 106；这里只保留下限，三位数按真实字宽扩大。
  value: { fontSize: 42, lineHeight: 59, color: colors.ink, minWidth: 106 },

  unitSlot: { minWidth: 45, paddingBottom: 4 },

  unit: { fontSize: 18, lineHeight: 25, color: colors.muted },

  descriptorSlot: { flexGrow: 1, flexBasis: 60, paddingBottom: 7.5 },

  descriptor: { ...typography.body, color: colors.ink, textAlign: 'right' },
});
