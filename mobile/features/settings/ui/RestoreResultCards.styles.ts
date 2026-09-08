import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  cards: { gap: spacing.regular },

  hero: {
    backgroundColor: colors.night,
    borderRadius: radii.card,
    paddingHorizontal: spacing.card,
    paddingTop: 18,
    paddingBottom: spacing.card,
  },

  brand: { position: 'absolute', top: spacing.card, right: spacing.card },

  heroLabelSlot: { paddingVertical: 2, paddingRight: 72 },

  heroLabel: { ...typography.body, color: colors.nightMuted },

  // 数字按原行高排版，右侧留出品牌的真实列，不能被字体缩放挤入图标。
  total: {
    fontSize: 62,
    lineHeight: 87,
    color: colors.white,
    marginTop: 12.5,
    marginBottom: -4.5,
    paddingRight: 72,
  },

  heroUnitSlot: { marginTop: 5, paddingVertical: 1 },

  heroUnit: { ...typography.body, color: colors.nightMuted },

  counts: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.medium },

  countCard: { flex: 1, padding: spacing.regular, paddingBottom: 18, borderRadius: 22 },

  morning: { backgroundColor: colors.peach },

  evening: { backgroundColor: colors.mist },

  periodHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 5 },

  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },

  periodLabel: { ...typography.caption, color: colors.ink, flex: 1, paddingVertical: 2 },

  countRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: spacing.small,
    rowGap: spacing.small,
    marginTop: 17,
  },

  count: { fontSize: 38, lineHeight: 53, color: colors.ink, marginVertical: -2, flexShrink: 1 },

  countUnit: { ...typography.caption, color: colors.muted, paddingVertical: 1.5 },
});
