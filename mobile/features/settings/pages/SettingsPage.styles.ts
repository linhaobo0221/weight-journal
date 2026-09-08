import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  content: {
    paddingTop: spacing.small,
    paddingHorizontal: spacing.page,
    paddingBottom: spacing.page,
    gap: spacing.regular,
  },

  // 标题 40 + 间距 2 + 副标题槽 22 + 底留白 8 = 72，长文本自然增高。
  header: { gap: spacing.micro, paddingBottom: spacing.small },

  title: { ...typography.title, color: colors.ink },

  subtitleSlot: { paddingVertical: 2 },

  subtitle: { ...typography.caption, color: colors.muted },

  body: { gap: spacing.medium },

  group: { borderRadius: radii.button, backgroundColor: colors.white },
});
