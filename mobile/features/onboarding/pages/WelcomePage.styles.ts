import { StyleSheet } from 'react-native';

import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  horizon: { marginTop: 26 },

  statementBox: { marginTop: spacing.section, paddingVertical: 3, justifyContent: 'center' },

  statement: { ...typography.statement, color: colors.ink },

  descriptionBox: { marginTop: 22, paddingVertical: 6, justifyContent: 'center' },

  description: { ...typography.body, color: colors.muted },

  footnoteBox: { paddingVertical: 1, justifyContent: 'center' },

  footnote: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
