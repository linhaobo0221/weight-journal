import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  content: { paddingTop: spacing.small, paddingHorizontal: spacing.page, paddingBottom: 28 },

  body: { marginTop: spacing.regular, gap: spacing.regular },

  countSlot: { paddingVertical: 1 },

  count: { fontSize: 24, lineHeight: 34, color: colors.ink },

  steps: { gap: spacing.small },

  noteSlot: { paddingVertical: 2 },

  note: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
