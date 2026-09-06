import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export function getTimeInputSize(fontScale: number) {
  const scale = Math.max(1, Math.min(fontScale, 1.5));
  return { width: 57 * scale, height: 61 * scale };
}
export const styles = StyleSheet.create({
  card: { borderRadius: radii.card, overflow: 'hidden', backgroundColor: colors.white },
  body: { minHeight: 130, paddingHorizontal: spacing.card, paddingTop: 12, paddingBottom: 17 },
  morning: { backgroundColor: colors.peach },
  evening: { backgroundColor: colors.night },
  row: { minHeight: 61, flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconSlot: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  icon: { display: 'flex', width: 20, height: 20 },
  timeButton: {
    flex: 1,
    minHeight: 61,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  time: { fontSize: 42, lineHeight: 59, color: colors.ink, fontVariant: ['tabular-nums'] },
  nightTime: { color: colors.white },
  arrow: { fontSize: 24, lineHeight: 34, color: colors.muted, width: 20, textAlign: 'center' },
  nightMuted: { color: colors.nightMuted },
  inputs: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  input: {
    fontFamily: fontFamilies.latin.regular,
    fontSize: 42,
    lineHeight: 59,
    includeFontPadding: false,
    color: colors.ink,
    textAlign: 'center',
    padding: 0,
  },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    marginTop: 18,
    minHeight: 22,
  },
  description: { flex: 1, ...typography.caption, color: colors.muted },
  edit: {
    minHeight: 22,
    minWidth: 80,
    justifyContent: 'center',
    alignItems: 'flex-end',
    flexShrink: 1,
  },
  editText: { ...typography.progress, color: colors.muted, textAlign: 'right' },
  error: { ...typography.caption, color: colors.action, padding: spacing.regular },
});
