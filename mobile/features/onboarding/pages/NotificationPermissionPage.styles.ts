import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';
export const styles = StyleSheet.create({
  preview: { marginTop: spacing.page },
  promise: { marginTop: 31.5, fontSize: 21, lineHeight: 29, color: colors.ink },
  explanation: { marginTop: 39.5, ...typography.caption, color: colors.muted },
  skip: { minHeight: 20, justifyContent: 'center', alignItems: 'center' },
  skipText: { ...typography.caption, color: colors.muted },
  error: { ...typography.caption, color: colors.action, marginTop: spacing.regular },
});
