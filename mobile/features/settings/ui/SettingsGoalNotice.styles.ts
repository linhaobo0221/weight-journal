import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

type BodySlotInput = { readonly fontScale: number; readonly lineCount: number };

export const styles = StyleSheet.create({
  notice: {
    paddingVertical: 13,
    paddingHorizontal: spacing.regular,
    gap: 4,
    borderRadius: radii.button,
    backgroundColor: colors.mist,
  },

  titleSlot: { paddingVertical: 1 },

  title: { ...typography.body, color: colors.ink },

  body: { fontSize: 12, lineHeight: 18, color: colors.muted },
});

/** 102:183 的 36 高文字框：单行 18 上下各留 9，两行不补内距，更多行自然撑开。 */
export function getNoticeBodySlotStyle({ fontScale, lineCount }: BodySlotInput): ViewStyle {
  return { paddingVertical: lineCount === 1 ? 9 * fontScale : 0 };
}
