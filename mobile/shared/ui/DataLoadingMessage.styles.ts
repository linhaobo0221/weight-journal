import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  message: { gap: 22 },

  dots: {
    flexDirection: 'row',
    alignSelf: 'center',
    gap: spacing.medium,
    marginRight: 1,
  },

  firstDot: { opacity: 0.35 },

  secondDot: { opacity: 0.65 },

  copy: { gap: 10 },

  titleSlot: { paddingVertical: 1.5 },

  title: { ...typography.label, color: colors.ink, textAlign: 'center' },

  captionSlot: { paddingVertical: 2 },

  caption: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
