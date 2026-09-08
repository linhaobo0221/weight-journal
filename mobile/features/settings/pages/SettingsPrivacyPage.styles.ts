import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  // 默认画板页尾距底部安全区 38；正文增高优先消耗中间留白，再自然滚动。
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingTop: spacing.small,
    paddingHorizontal: spacing.page,
    paddingBottom: 38,
    gap: 14,
  },

  body: { marginTop: spacing.regular, gap: spacing.regular },

  actions: { gap: spacing.small },

  actionCard: { borderRadius: 16, backgroundColor: colors.white },

  footer: { gap: spacing.section },

  legal: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },

  legalLink: { flexShrink: 1, paddingVertical: 2 },

  legalText: { ...typography.caption, color: colors.muted, textAlign: 'center' },

  pressedLink: { color: colors.action },

  signatureSlot: { paddingVertical: 2.5 },

  signature: { ...typography.progress, color: colors.muted, textAlign: 'center' },
});
