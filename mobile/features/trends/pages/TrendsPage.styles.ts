import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

// 页面正常内容决定布局高度；旧周期只作为绝对定位的淡出层，不重复占据滚动高度。
export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  scroll: { flex: 1 },

  content: { paddingTop: spacing.small, paddingHorizontal: spacing.page, gap: spacing.regular },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  titleGroup: { flex: 1, gap: 2, paddingBottom: 2 },

  title: { ...typography.title, color: colors.ink },

  subtitleSlot: { width: 210, maxWidth: '100%', paddingVertical: 1 },

  subtitle: { ...typography.caption, color: colors.muted },

  target: { width: 132, paddingVertical: 2 },

  targetText: { ...typography.caption, color: colors.muted, textAlign: 'right' },

  transition: { position: 'relative' },

  previous: { ...StyleSheet.absoluteFill },
});

/** 使用 useScrollEndSpace 计算的末尾留白，避免在页面内再次添加导航已经处理的安全区。 */
export function contentEndSpace(space: number): ViewStyle {
  return { paddingBottom: space };
}
