import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  readout: { minHeight: 274, alignItems: 'center', gap: spacing.small },

  period: {
    width: 220,
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
  },

  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },

  periodLabel: { width: 112, minHeight: 24, justifyContent: 'center' },

  periodText: { ...typography.body, color: colors.ink },

  dateSlot: { width: '100%', minHeight: 20, justifyContent: 'center' },

  date: { ...typography.caption, color: colors.muted, textAlign: 'center' },

  valueRow: {
    width: '100%',
    minHeight: 112,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: spacing.small,
  },

  valueSlot: { minWidth: 180, minHeight: 104, flexShrink: 1, justifyContent: 'center' },

  wideValueSlot: { minWidth: 208 },

  value: { fontSize: 88, lineHeight: 104, color: colors.ink, textAlign: 'left' },

  // Reuse the Figma five-character variant for every long value, including valid lb / 斤 readings.
  longValue: { fontSize: 64 },

  // The 31 pt line and scaled glyphs must fit inside their native layout bounds.
  unitSlot: { minWidth: 35, minHeight: 31, justifyContent: 'center' },

  unit: { fontSize: 22, lineHeight: 31, color: colors.muted, textAlign: 'left' },

  previous: {
    width: 202,
    minHeight: 32,
    maxWidth: '100%',
    paddingHorizontal: spacing.optionGap,
    paddingVertical: 7,
    backgroundColor: colors.paper,
    borderRadius: 16,
    justifyContent: 'center',
  },

  previousTextSlot: { minHeight: 18, justifyContent: 'center' },

  previousText: { ...typography.progress, color: colors.muted, textAlign: 'center' },

  hintSlot: { width: '100%', minHeight: 20, justifyContent: 'center' },

  hint: { ...typography.progress, color: colors.muted, textAlign: 'center' },

  errorBackground: { width: 244, paddingHorizontal: 27, backgroundColor: colors.errorBackground },

  invalidText: { color: '#000000' },

  error: { color: colors.error },

  notice: { alignSelf: 'stretch' },
});
