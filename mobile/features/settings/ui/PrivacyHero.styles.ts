import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.card,
    paddingTop: 18,
    paddingBottom: 15,
    gap: 14,
    backgroundColor: colors.night,
    borderRadius: radii.card,
  },

  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },

  // 两行 37 行高加上下各 3 对齐留白，对应源稿的 80 高文字槽。
  titleSlot: { flex: 1, paddingVertical: 3 },

  title: { fontSize: 27, lineHeight: 37, color: colors.white },

  mark: { display: 'flex', flexShrink: 0, marginTop: 2 },

  captionSlot: { paddingVertical: 1.5 },

  caption: { ...typography.caption, color: colors.nightMuted },
});
