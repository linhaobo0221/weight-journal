import { StyleSheet } from 'react-native';

import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  greeting: { marginTop: spacing.page },

  options: { marginTop: spacing.card },

  optionGroup: { gap: spacing.optionGap },

  noteBox: { marginTop: 25, paddingVertical: 2, justifyContent: 'center' },

  note: { ...typography.caption, color: colors.muted },
});
