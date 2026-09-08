import { StyleSheet } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  content: { gap: 12 },

  grid: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingHorizontal: 18.5,
    paddingTop: 12,
    paddingBottom: 16,
  },

  week: { flexDirection: 'row' },

  weekday: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    paddingVertical: 2.5,
    color: colors.muted,
    textAlign: 'center',
  },

  weeks: { marginTop: 6 },

  cell: { flex: 1, paddingTop: 2, paddingBottom: 10, borderRadius: 14, alignItems: 'center' },

  highlight: { ...StyleSheet.absoluteFill, backgroundColor: colors.peach, borderRadius: 14 },

  day: { fontSize: 14, lineHeight: 20, paddingVertical: 2, color: colors.ink, textAlign: 'center' },

  dots: { flexDirection: 'row', gap: 4, marginTop: 8 },

  dot: { width: 4, height: 4, borderRadius: radii.full },

  morningDot: { backgroundColor: colors.action },

  eveningDot: { backgroundColor: colors.chartBlue },

  morningReading: { color: colors.action },

  eveningReading: { color: colors.chartBlue },

  absentDot: { opacity: 0 },

  outside: { opacity: 0.32 },

  unrecorded: { opacity: 0.72 },

  pressed: { opacity: 0.65 },

  disabled: { opacity: 0.35 },

  legend: { flexDirection: 'row', alignItems: 'center', paddingLeft: 4, gap: 10 },

  legendGroup: { flexDirection: 'row', alignItems: 'center', gap: 7 },

  legendDot: { width: 5, height: 5, borderRadius: radii.full },

  legendLabel: {
    width: 50,
    fontSize: 12,
    lineHeight: 17,
    paddingVertical: 2.5,
  },

  instruction: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    paddingVertical: 2.5,
    color: colors.muted,
    textAlign: 'right',
  },

  selectedCard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
  },

  selectedHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },

  selectedDate: { flex: 1, fontSize: 15, lineHeight: 21, paddingVertical: 1.5, color: colors.ink },

  detailsButton: { width: 60, paddingVertical: 3 },

  details: { fontSize: 13, lineHeight: 18, color: colors.action, textAlign: 'right' },

  selectedReadings: { flexDirection: 'row', alignItems: 'center', gap: 25, marginTop: 6 },

  selectedValue: { flex: 1, fontSize: 23, lineHeight: 32, paddingVertical: 2 },

  selectedDelta: {
    marginTop: 6,
    paddingVertical: 1.5,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },

  summary: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
  },

  summaryTitle: { fontSize: 16, lineHeight: 22, paddingVertical: 1, color: colors.ink },

  metrics: { marginTop: 12, gap: 8 },

  metricRow: { flexDirection: 'row', gap: 25 },

  metric: { flex: 1, gap: 2 },

  metricLabel: {
    flexGrow: 1,
    paddingVertical: 1.5,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },

  metricValue: { paddingVertical: 0.5, fontSize: 22, lineHeight: 31, color: colors.ink },
});
