import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  content: {
    paddingTop: spacing.small,
    paddingHorizontal: spacing.page,
    // 中文稿按钮底 724、底栏顶 754；真实底部安全区由 Tab 持有一次。
    paddingBottom: 30,
  },

  body: { marginTop: spacing.regular, gap: spacing.regular },

  // 提示卡底 654 至按钮顶 668；保存跟随内容，不定位到屏幕底部。
  save: { marginTop: 14 },

  loading: { marginTop: spacing.regular, ...typography.caption, color: colors.muted },

  feedback: { gap: spacing.regular },

  feedbackVisible: { marginTop: spacing.regular },
});
