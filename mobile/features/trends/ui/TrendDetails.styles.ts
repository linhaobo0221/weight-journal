import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { colors, spacing } from '@/shared/constants/designTokens';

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

/** Preserve Figma's centered 67 pt line in its 52 pt footprint without constraining native Text height. */
export function meanNumberLayout(fontScale: number): TextStyle {
  return { marginVertical: ((52 - 67) / 2) * fontScale };
}

export function meanUnitLayout(fontScale: number): ViewStyle {
  return { paddingTop: 23.5 * fontScale, paddingBottom: 0.5 * fontScale };
}
