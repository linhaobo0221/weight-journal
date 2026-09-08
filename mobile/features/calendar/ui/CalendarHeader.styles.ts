import { StyleSheet } from 'react-native';
import { colors, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  header: { gap: 2 },

  // The 190 pt month control stays at x=155 on the 345 pt content width.
  // Natural title widths also accommodate the Japanese/English 144 pt text boxes.
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    rowGap: 2,
  },

  title: { ...typography.title, color: colors.ink, maxWidth: '100%' },

  month: {
    width: 190,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 18,
    backgroundColor: colors.white,
  },

  arrow: {
    width: 44,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },

  arrowText: { fontSize: 24, lineHeight: 34, color: colors.ink, textAlign: 'center' },

  nextArrow: { color: colors.muted },

  pressed: { backgroundColor: colors.line },

  monthLabel: { flex: 1, justifyContent: 'center', paddingVertical: 9.5 },

  monthText: { fontSize: 18, lineHeight: 25, color: colors.ink, textAlign: 'center' },

  previous: { ...StyleSheet.absoluteFill, justifyContent: 'center' },

  subtitleSlot: { paddingVertical: 2 },

  subtitle: { ...typography.caption, color: colors.muted },
});
