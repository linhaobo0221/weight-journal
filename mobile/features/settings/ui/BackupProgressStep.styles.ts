import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.regular,
    paddingRight: spacing.page,
    paddingTop: spacing.small,
    paddingBottom: 7,
    gap: spacing.small,
    backgroundColor: colors.white,
    borderRadius: 16,
  },

  indexSlot: { width: 30, flexShrink: 0, paddingVertical: 0.5, marginTop: 1 },

  index: { fontSize: 15, lineHeight: 21, color: colors.action },

  content: { flex: 1, gap: 1 },

  labelSlot: { paddingVertical: 1 },

  label: { ...typography.body, color: colors.ink },

  statusSlot: { paddingVertical: 0.5 },

  outgoing: { ...StyleSheet.absoluteFill, paddingVertical: 0.5 },

  status: { ...typography.progress, color: colors.muted },

  processing: { color: colors.action },
});
