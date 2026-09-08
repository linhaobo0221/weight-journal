import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // Product revision: date / delta / weight at y=3/24/38, with natural rows totaling 56 pt.
  cell: { flex: 1, paddingTop: 3, borderRadius: 10 },

  // The date-only Figma cell has a 20 pt date at y=3 and 33 pt bottom padding.
  empty: { paddingBottom: 33 },

  unrecorded: { opacity: 0.7 },

  outside: { opacity: 0.34 },

  date: { fontSize: 14, lineHeight: 20, color: colors.ink, textAlign: 'center' },

  readings: { marginTop: 1 },

  weight: { fontSize: 13, lineHeight: 18, textAlign: 'center' },

  delta: { fontSize: 10, lineHeight: 14, color: colors.muted, textAlign: 'center' },

  morningReading: { color: colors.action },

  eveningReading: { color: colors.chartBlue },

  highlight: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.peach,
    borderColor: colors.action,
    borderWidth: 1,
    borderRadius: 10,
  },

  eveningHighlight: { backgroundColor: colors.mist, borderColor: colors.chartBlue },

  pressed: { backgroundColor: colors.line },
});
