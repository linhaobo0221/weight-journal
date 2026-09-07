import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  summary: { gap: spacing.regular },
  metrics: {
    minHeight: 66,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 17,
  },
  metric: { flex: 1, gap: 4 },
  metricLabelSlot: { minHeight: 18, justifyContent: 'center' },
  metricLabel: { ...typography.progress, color: colors.muted },
  metricValueSlot: { minHeight: 36, justifyContent: 'center' },
  metricValue: { fontSize: 28, lineHeight: 36, color: colors.ink },
  rhythm: {
    minHeight: 128,
    padding: spacing.regular,
    gap: spacing.small,
    borderRadius: radii.card,
    backgroundColor: colors.white,
  },
  rhythmHeading: {
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  rhythmTitleSlot: { width: 130, flexShrink: 1, minHeight: 22, justifyContent: 'center' },
  rhythmTitle: { ...typography.body, color: colors.ink },
  rhythmHintSlot: { width: 150, flexShrink: 1, minHeight: 18, justifyContent: 'center' },
  rhythmHint: {
    ...typography.progress,
    color: colors.muted,
    textAlign: 'right',
  },
  goal: { minHeight: 62, gap: spacing.optionGap },
  goalHeading: {
    minHeight: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.small,
  },
  goalLabelSlot: { width: 245, flexShrink: 1, minHeight: 20, justifyContent: 'center' },
  goalLabel: { ...typography.caption, color: colors.ink },
  goalPercentSlot: { width: 70, minHeight: 20, justifyContent: 'center' },
  goalPercent: { ...typography.caption, color: colors.muted, textAlign: 'right' },
  goalTrack: { height: 6, borderRadius: radii.full, backgroundColor: colors.line },
  goalFill: { height: 6, borderRadius: radii.full, backgroundColor: colors.action },
  goalDistanceSlot: { minHeight: 18, justifyContent: 'center' },
  goalDistance: { ...typography.progress, color: colors.muted },
});

export function getGoalFillStyle(percent: number): ViewStyle {
  return { width: `${Math.min(100, Math.max(0, percent))}%` };
}
