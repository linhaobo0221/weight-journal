import { StyleSheet } from 'react-native';

import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  progress: { marginTop: spacing.medium },
  greeting: { marginTop: spacing.page },
  options: { marginTop: spacing.card, gap: spacing.optionGap },
  noteBox: { marginTop: 25, minHeight: 22, justifyContent: 'center' },
  note: { ...typography.caption, color: colors.muted },
});
