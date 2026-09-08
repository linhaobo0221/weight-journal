import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

const bodyTextSlotHeight = 36;

export const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.regular,
    paddingVertical: 13,
    gap: 4,
    borderRadius: radii.button,
    backgroundColor: colors.mist,
  },

  // 20 行高上下各留 1，形成 Figma 标题槽的 22 高；多行按内容增长。
  titleSlot: { paddingVertical: 1, justifyContent: 'center' },

  title: { ...typography.body, color: colors.ink },

  body: { fontSize: 12, lineHeight: 18, color: colors.muted },
});

export function getBodyAlignmentStyle(textHeight: number | null): ViewStyle {
  // 正文在 36 高的设计槽内居中；超出时不加留白，由真实文字撑开卡片。
  // 测量可见 Text 自身，不设置固定文字高度，也不插入隐藏占位文字。
  const paddingVertical =
    textHeight === null ? 0 : Math.max(0, (bodyTextSlotHeight - textHeight) / 2);

  return { paddingVertical };
}
