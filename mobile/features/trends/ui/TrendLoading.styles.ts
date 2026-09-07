import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // Figma 106:2013: 388 pt card, dots at y=175, final text ends at y=262.
  // Express these leaf positions as spacing so larger text can grow without clipping.
  card: {
    paddingHorizontal: spacing.card,
    paddingTop: 175,
    paddingBottom: 126,
    gap: 22,
    backgroundColor: colors.white,
    borderRadius: radii.card,
  },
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
