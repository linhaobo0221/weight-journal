import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  cards: { marginTop: spacing.page, gap: spacing.card },

  noteBox: { marginTop: 36, paddingVertical: 2, justifyContent: 'center' },

  note: { ...typography.caption, color: colors.muted },
});
