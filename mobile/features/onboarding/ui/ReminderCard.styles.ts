import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: { borderRadius: radii.card, overflow: 'hidden', backgroundColor: colors.white },

  // The Figma body begins at y=60, overlapping the 64-high toggle row by 4.
  body: { marginTop: -4, paddingHorizontal: spacing.card, paddingTop: 12, paddingBottom: 17 },

  morning: { backgroundColor: colors.peach },

  evening: { backgroundColor: colors.night },

  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },

  iconSlot: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 19,
  },

  icon: { display: 'flex', width: 20, height: 20 },

  timeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  timeSlot: { width: 190, flexShrink: 1, paddingVertical: 1, justifyContent: 'center' },

  arrowSlot: { width: 20, height: 30, marginRight: 2, marginTop: 3, justifyContent: 'center' },

  time: { fontSize: 42, lineHeight: 59, color: colors.ink, fontVariant: ['tabular-nums'] },

  nightTime: { color: colors.white },

  arrow: { fontSize: 24, lineHeight: 34, color: colors.muted, width: 20, textAlign: 'center' },

  nightMuted: { color: colors.nightMuted },

  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 18,
    height: 22,
  },

  descriptionSlot: { flex: 1, height: 22, justifyContent: 'center' },

  description: { ...typography.caption, color: colors.muted },

  edit: {
    height: 22,
    width: 80,
    justifyContent: 'center',
    alignItems: 'flex-end',
    flexShrink: 1,
  },

  editText: { ...typography.progress, color: colors.muted, textAlign: 'right' },

  pressed: { opacity: 0.7 },
});
