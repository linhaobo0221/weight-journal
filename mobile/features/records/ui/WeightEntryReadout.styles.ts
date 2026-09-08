import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // 默认说明下方的 30 留白由通知槽前的 8 间距与底部 22 组成，长文案自然增高。
  readout: { alignItems: 'center', gap: spacing.small, paddingBottom: 22 },

  period: {
    width: 220,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
  },

  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },

  periodLabel: { width: 112, paddingVertical: 2 },

  periodText: { ...typography.body, color: colors.ink },

  dateSlot: { width: '100%', paddingVertical: 1 },

  date: { ...typography.caption, color: colors.muted, textAlign: 'center' },

  // 大字号保留真实字宽；超过屏宽时横向查看，不能缩字或截断小数。
  valueViewport: { alignSelf: 'stretch', flexGrow: 0, flexShrink: 0 },

  valueRow: {
    flexGrow: 1,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: spacing.small,
  },

  // 沿用 Inter 默认数字；tabular-nums 会把 1 替换为带底横线的字形。
  // 整数、小数及错误状态共享字号和行高，输入变化只改变文字的自然宽度。
  value: {
    fontSize: 88,
    lineHeight: 104,
    flexShrink: 0,
    color: colors.ink,
    textAlign: 'left',
  },

  unit: {
    minWidth: 35,
    flexShrink: 0,
    fontSize: 22,
    lineHeight: 31,
    color: colors.muted,
    textAlign: 'left',
  },

  previous: {
    width: 202,
    maxWidth: '100%',
    paddingHorizontal: spacing.optionGap,
    paddingVertical: 7,
    backgroundColor: colors.paper,
    borderRadius: 16,
    justifyContent: 'center',
  },

  previousTextSlot: { paddingVertical: 0.5 },

  previousText: { ...typography.progress, color: colors.muted, textAlign: 'center' },

  hintSlot: { width: '100%', paddingVertical: 1.5 },

  hint: { ...typography.progress, color: colors.muted, textAlign: 'center' },

  errorBackground: { width: 244, paddingHorizontal: 27, backgroundColor: colors.errorBackground },

  invalidText: { color: '#000000' },

  error: { color: colors.error },

  notice: { alignSelf: 'stretch' },
});
