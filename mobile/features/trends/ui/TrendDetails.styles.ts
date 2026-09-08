import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { colors, spacing } from '@/shared/constants/designTokens';

// 图卡、图例和选中日读数的静态样式；数据分组与数值格式分别由组件和呈现模型负责。
export const styles = StyleSheet.create({
  group: { gap: spacing.regular, backgroundColor: colors.paper },

  card: {
    padding: spacing.card,
    gap: spacing.medium,
    backgroundColor: colors.white,
    borderRadius: 28,
  },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 15,
  },

  mean: { flexShrink: 1, gap: spacing.micro },

  meanLabelSlot: { paddingVertical: 0.5 },

  meanLabel: { fontSize: 12, lineHeight: 17, color: colors.muted },

  meanValue: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },

  numberSlot: { minWidth: 112 },

  number: { fontSize: 48, lineHeight: 67, letterSpacing: -1.5, color: colors.ink },

  unitSlot: { width: 30 },

  unit: { fontSize: 18, lineHeight: 25, color: colors.muted },

  readout: { flexBasis: 112, flexGrow: 1, flexShrink: 1, paddingTop: 4, gap: 4 },

  summaryRangeSlot: { paddingVertical: 0.5 },

  summaryRange: { fontSize: 12, lineHeight: 17, color: colors.muted, textAlign: 'right' },

  readingSlot: { paddingVertical: 1 },

  reading: { fontSize: 13, lineHeight: 18, color: colors.ink, textAlign: 'right' },

  // 晨晚颜色同时用于图例、日期和读数，与体重大小及差额正负无关。
  morning: { color: colors.action },

  evening: { color: colors.chartBlue },

  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8.5 },

  legendItem: { width: 80, flexShrink: 1, paddingVertical: 0.5 },

  legendText: { fontSize: 12, lineHeight: 17 },

  rangeSlot: { flex: 1, paddingVertical: 1.5 },

  range: { fontSize: 11, lineHeight: 15, color: colors.muted, textAlign: 'right' },

  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 17,
    paddingTop: 4,
    paddingBottom: 14,
  },

  metric: { flex: 1, gap: 4 },

  metricLabelSlot: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    columnGap: spacing.small,
    rowGap: spacing.micro,
    paddingVertical: 0.5,
  },

  metricLabel: { fontSize: 12, lineHeight: 17, color: colors.muted },

  metricValue: { fontSize: 28, lineHeight: 36, color: colors.ink },
});

/**
 * 沿用现有均值排版：67 的文字行高相对 52 的布局占位居中，上下各回收 7.5 外边距。
 * 按系统字号同步缩放外边距，保留 Text 本身的完整行高，不给原生文字锁定裁切高度。
 */
export function meanNumberLayout(fontScale: number): TextStyle {
  return { marginVertical: ((52 - 67) / 2) * fontScale };
}

/** 单位字号较小，按既有上下内距与大数字对齐；系统字号变化时同步调整内距。 */
export function meanUnitLayout(fontScale: number): ViewStyle {
  return { paddingTop: 23.5 * fontScale, paddingBottom: 0.5 * fontScale };
}
