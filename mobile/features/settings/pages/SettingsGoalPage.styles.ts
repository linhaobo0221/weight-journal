import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  scroll: { flex: 1 },

  content: {
    paddingTop: spacing.small,
    paddingHorizontal: spacing.page,
    flexGrow: 1,
    gap: spacing.regular,
  },

  body: { gap: spacing.regular },

  clear: { paddingVertical: 12, borderRadius: radii.button },

  clearPressed: { backgroundColor: colors.peach },

  clearText: { ...typography.body, color: colors.action, textAlign: 'center' },

  loading: { ...typography.caption, color: colors.muted },

  // 104:452 底边 646 到 104:454 顶边 668 共 22；body 的 gap 已提供其中 16。
  save: { marginTop: 6 },
});
