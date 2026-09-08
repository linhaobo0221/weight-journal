import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  headingSlot: { paddingVertical: 1.5 },

  heading: { ...typography.label, color: colors.ink },

  // 源稿说明两行正文之后仍留 20 给后续提示，不锁定多语言文字高度。
  explanation: { fontSize: 14, lineHeight: 22, color: colors.muted, paddingBottom: 20 },

  steps: { gap: spacing.small },
});
