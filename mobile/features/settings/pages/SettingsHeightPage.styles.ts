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

  // 延续已确认的设置编辑排版：清除后共 22 间距，保存随内容移动。
  save: { marginTop: 6 },
});
