import { StyleSheet } from 'react-native';
import { colors, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  header: { gap: 2 },

  // 在 345 pt 内容宽度下，190 pt 月份控件从 x=155 开始。
  // 标题保留自然宽度，同时容纳日文 / 英文的 144 pt 文本框。
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    rowGap: 2,
  },

  title: { ...typography.title, color: colors.ink, maxWidth: '100%' },

  month: {
    width: 190,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 18,
    backgroundColor: colors.white,
  },

  arrow: {
    width: 44,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },

  arrowText: { fontSize: 24, lineHeight: 34, color: colors.ink, textAlign: 'center' },

  disabledArrow: { color: colors.muted },

  pressed: { backgroundColor: colors.line },

  monthLabel: { flex: 1, justifyContent: 'center', paddingVertical: 9.5 },

  monthText: { fontSize: 18, lineHeight: 25, color: colors.ink, textAlign: 'center' },

  previous: { ...StyleSheet.absoluteFill, justifyContent: 'center' },

  subtitleSlot: { paddingVertical: 2 },

  subtitle: { ...typography.caption, color: colors.muted },
});
