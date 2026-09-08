import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colors.paper },

  error: { justifyContent: 'center', padding: spacing.page, gap: spacing.regular },

  errorTitle: { ...typography.title, color: colors.ink },

  errorBody: { ...typography.body, color: colors.muted },

  retry: {
    minHeight: 56,
    borderRadius: radii.button,
    backgroundColor: colors.action,
    alignItems: 'center',
    justifyContent: 'center',
  },

  retryPressed: { backgroundColor: colors.actionPressed },

  retryLabel: { ...typography.label, color: colors.white },
});
