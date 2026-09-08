import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingHorizontal: spacing.page,
    paddingBottom: 28,
    gap: 16,
  },

  body: { marginTop: 16, gap: 16 },

  card: {
    backgroundColor: colors.night,
    borderRadius: radii.card,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 11,
  },

  statementSlot: { marginTop: 21, paddingVertical: 1 },

  statement: { ...typography.statement, color: colors.white },

  captionSlot: { marginTop: 6, paddingVertical: 1.5 },

  caption: { ...typography.progress, color: colors.nightMuted },

  headingSlot: { paddingVertical: 1.5 },

  heading: { fontSize: 18, lineHeight: 25, color: colors.ink },

  steps: { gap: 8 },

  noteSlot: { paddingVertical: 2 },

  note: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
