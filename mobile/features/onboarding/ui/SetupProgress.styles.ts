import { StyleSheet } from 'react-native';

import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  progress: { paddingBottom: 5 },

  labels: {
    height: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },

  label: { ...typography.progress, color: colors.muted },

  labelSlot: { width: 200, flexShrink: 1, justifyContent: 'center' },

  valueSlot: { width: 57, justifyContent: 'center' },

  value: { textAlign: 'right' },

  bars: { marginTop: 11, flexDirection: 'row', gap: 7.3 },

  bar: { flex: 1, height: 3, backgroundColor: colors.line, borderRadius: 8, overflow: 'hidden' },

  current: { ...StyleSheet.absoluteFill, backgroundColor: colors.action },
});
