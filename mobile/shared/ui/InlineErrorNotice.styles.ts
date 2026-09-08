import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  notice: {
    backgroundColor: colors.errorBackground,
    borderRadius: 18,
    minHeight: 60,
    paddingHorizontal: spacing.regular,
    paddingVertical: spacing.small,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },

  copy: { flex: 1, gap: 2 },

  title: { ...typography.body, minHeight: 22, color: colors.error },

  detail: { ...typography.progress, minHeight: 20, color: colors.error },

  retry: {
    minHeight: 44,
    minWidth: 70,
    padding: spacing.small,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '40%',
  },

  retryText: { ...typography.body, color: colors.error, textAlign: 'center' },

  pressed: { backgroundColor: colors.line },

  disabled: { opacity: 0.5 },
});
