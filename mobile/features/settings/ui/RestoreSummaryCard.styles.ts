import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingHorizontal: spacing.card,
    paddingTop: 17,
    paddingBottom: spacing.card,
  },

  labelSlot: { paddingVertical: 1.5 },

  label: { ...typography.caption, color: colors.muted },

  countRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: spacing.page,
    rowGap: spacing.small,
    marginTop: 7,
  },

  // 73 行高居中于源稿 65 槽；用负边距保留真实字体行高，长内容仍可增长。
  count: { fontSize: 52, lineHeight: 73, color: colors.ink, marginVertical: -4 },

  unit: { fontSize: 15, lineHeight: 21, color: colors.muted, paddingVertical: 1.5 },

  divider: { height: 1, backgroundColor: colors.line, marginTop: spacing.regular },

  details: { marginTop: 15, gap: spacing.medium },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
    paddingVertical: 1,
  },

  detailLabel: { ...typography.progress, color: colors.muted, flexShrink: 1 },

  value: { ...typography.caption, color: colors.ink, textAlign: 'right', flexShrink: 1 },
});
