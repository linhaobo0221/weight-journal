import { StyleSheet } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  content: { gap: 16 },
  // Source 106:1669: art at y=20 h=204, title y=240, description y=287, bottom inset=49.
  card: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 49,
    borderRadius: radii.horizon,
    backgroundColor: colors.white,
  },
  illustration: { width: 265, maxWidth: '100%', aspectRatio: 265 / 204, alignSelf: 'center' },
  titleSlot: { marginTop: 16, paddingVertical: 1.5 },
  title: { fontSize: 22, lineHeight: 31, color: colors.ink, textAlign: 'center' },
  descriptionSlot: { marginTop: 13, paddingHorizontal: 10, paddingVertical: 2 },
  description: { fontSize: 14, lineHeight: 24, color: colors.muted, textAlign: 'center' },
});
