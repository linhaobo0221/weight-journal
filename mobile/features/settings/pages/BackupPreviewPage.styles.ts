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
    gap: spacing.regular,
  },

  body: { marginTop: spacing.regular, gap: spacing.regular },

  info: { gap: spacing.small },

  noteSlot: { paddingVertical: 2 },

  note: { ...typography.caption, textAlign: 'center', color: colors.muted },
});
