import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  preview: { marginTop: spacing.page },

  promiseBox: { marginTop: 29, paddingVertical: 2.5, justifyContent: 'center' },

  promise: { fontSize: 21, lineHeight: 29, color: colors.ink },

  explanationBox: { marginTop: 22, paddingVertical: 8, justifyContent: 'center' },

  explanation: { ...typography.caption, color: colors.muted },

  skip: { height: 20, justifyContent: 'center', alignItems: 'center' },

  skipText: { ...typography.caption, color: colors.muted },

  error: { ...typography.caption, color: colors.action, marginTop: spacing.regular },
});
