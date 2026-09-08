import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingTop: spacing.small,
    paddingHorizontal: spacing.page,
    paddingBottom: 28,
    gap: spacing.section,
  },

  body: { marginTop: spacing.regular, gap: spacing.regular },

  noteSlot: { paddingVertical: 2 },

  note: { ...typography.caption, color: colors.muted },
});
