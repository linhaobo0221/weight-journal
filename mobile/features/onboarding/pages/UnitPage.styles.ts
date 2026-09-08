import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  preview: { marginTop: spacing.page },

  options: { marginTop: spacing.card, gap: spacing.optionGap },

  conversion: { marginTop: 18, paddingVertical: 2, justifyContent: 'center' },

  noteBox: { marginTop: 13, paddingVertical: 2, justifyContent: 'center' },

  note: { ...typography.caption, color: colors.muted },
});
