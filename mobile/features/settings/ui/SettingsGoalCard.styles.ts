import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.card,
    paddingVertical: spacing.regular,
    borderRadius: radii.card,
    backgroundColor: colors.peach,
  },

  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },

  labelSlot: { flex: 1, paddingVertical: 1 },

  editSlot: { width: 70, paddingVertical: 2 },

  editPressed: { opacity: 0.65 },

  label: { ...typography.body, color: colors.ink },

  edit: { ...typography.caption, color: colors.action, textAlign: 'right' },

  // 原稿 60 高数字框居中容纳 64 行高，上下各伸出 2；保留实际行高和原始轨道 y=105。
  readoutRow: {
    marginTop: -2,
    marginBottom: 5,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 18,
  },

  measurement: { flexDirection: 'row', alignItems: 'baseline', flexShrink: 1, gap: 21 },

  value: { fontSize: 46, lineHeight: 64, color: colors.ink, flexShrink: 1 },

  unit: { ...typography.label, color: colors.muted },

  remaining: {
    ...typography.body,
    maxWidth: 128,
    flexShrink: 1,
    color: colors.ink,
    textAlign: 'right',
  },
});
