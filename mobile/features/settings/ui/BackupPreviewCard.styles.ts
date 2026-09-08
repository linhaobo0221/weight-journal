import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    paddingTop: spacing.card,
    paddingHorizontal: spacing.card,
    paddingBottom: 15,
    backgroundColor: colors.night,
    borderRadius: radii.card,
  },

  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },

  headerCopy: { flex: 1 },

  titleSlot: { paddingVertical: 1 },

  title: { fontSize: 17, lineHeight: 24, color: colors.white },

  typeSlot: { paddingVertical: 0.5 },

  type: { ...typography.progress, color: colors.nightMuted },

  rule: { marginTop: 18, height: 1, backgroundColor: colors.nightMuted, opacity: 0.25 },

  // 源稿 60 高文字框容纳 67 行高：按真实排版上移 3.5，不能裁切数字。
  countRow: {
    marginTop: 9.5,
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    columnGap: spacing.regular,
  },

  count: { fontSize: 48, lineHeight: 67, color: colors.white },

  countLabelSlot: { paddingVertical: 1, marginBottom: 11.5, flexShrink: 1 },

  countLabel: { ...typography.body, color: colors.nightMuted },

  footer: {
    marginTop: 9.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },

  dateSlot: { flex: 1, paddingVertical: 1 },

  date: { ...typography.caption, color: colors.nightMuted },

  encryptedSlot: { flexShrink: 1, paddingVertical: 1.5 },

  encrypted: { ...typography.progress, textAlign: 'right', color: colors.peach },
});
