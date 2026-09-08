import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

const messageSlotHeight = 33;

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.medium },

  indexSlot: { width: 30, flexShrink: 0, marginTop: 4, paddingVertical: 2 },

  index: { ...typography.caption, color: colors.action },

  copy: { flex: 1, gap: 3 },

  titleSlot: { paddingVertical: 1.5 },

  title: { fontSize: 15, lineHeight: 21, color: colors.ink },

  message: { ...typography.progress, color: colors.muted },
});

export function getMessageSlotStyle(messageHeight: number | null): ViewStyle {
  // 源稿正文槽高 33 且顶端对齐；只补下方留白，实际文字更高时自然展开。
  const textHeight = messageHeight ?? typography.progress.lineHeight;

  return { paddingBottom: Math.max(0, messageSlotHeight - textHeight) };
}
