import { StyleSheet } from 'react-native';
import { colors, radii, spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.night,
    borderRadius: radii.card,
    paddingTop: spacing.page,
    paddingHorizontal: spacing.card,
    paddingBottom: 22,
  },

  titleSlot: { marginTop: spacing.regular, paddingVertical: 1 },

  title: { fontSize: 26, lineHeight: 37, color: colors.white },

  track: { marginTop: spacing.card, height: 4, borderRadius: radii.full, overflow: 'hidden' },

  trackBackground: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.nightMuted,
    opacity: 0.25,
  },

  fill: { height: 4, backgroundColor: colors.sun, borderRadius: radii.full },
});
