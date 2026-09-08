import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },

  evening: { backgroundColor: colors.mist },

  scroll: { flex: 1 },

  content: {
    paddingHorizontal: spacing.page,
    paddingTop: 22,
    gap: spacing.small,
  },

  // 键盘固定在底部，共通加载提示只在上方实际可用区域居中。
  loadingContent: { flexGrow: 1, justifyContent: 'center' },

  localOnlySlot: { width: '100%', minHeight: 18, justifyContent: 'center' },

  localOnly: { ...typography.progress, textAlign: 'center', color: colors.muted },
});

export function getScrollContentStyle(endSpace: number): ViewStyle {
  return { flexGrow: 1, paddingBottom: endSpace };
}
