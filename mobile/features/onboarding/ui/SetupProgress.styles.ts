import { StyleSheet } from 'react-native';

import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  progress: { minHeight: 37, paddingBottom: 5 },
  labels: {
    minHeight: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  label: { ...typography.progress, color: colors.muted },
  bars: { marginTop: 11, flexDirection: 'row', gap: 7.3 },
  bar: { flex: 1, height: 3, backgroundColor: colors.line, borderRadius: 8, overflow: 'hidden' },
  current: { ...StyleSheet.absoluteFill, backgroundColor: colors.action },
});
