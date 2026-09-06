import { StyleSheet } from 'react-native';

import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  horizon: { marginTop: 26 },
  statementBox: { marginTop: spacing.section, minHeight: 84, justifyContent: 'center' },
  statement: { ...typography.statement, color: colors.ink },
  descriptionBox: { marginTop: 22, minHeight: 52, justifyContent: 'center' },
  description: { ...typography.body, color: colors.muted },
  footnoteBox: { minHeight: 20, justifyContent: 'center' },
  footnote: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
