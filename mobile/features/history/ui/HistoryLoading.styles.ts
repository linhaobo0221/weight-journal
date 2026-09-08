import { StyleSheet } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  content: { gap: 12 },

  month: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: colors.white,
    borderRadius: radii.button,
  },

  monthLabel: { fontSize: 23, lineHeight: 32, color: colors.ink, textAlign: 'center' },

  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 126,
  },

  weekdays: { flexDirection: 'row' },

  weekday: {
    flex: 1,
    paddingVertical: 6,
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
    textAlign: 'center',
  },

  divider: { height: 1, marginTop: 14, backgroundColor: colors.line },

  message: { marginTop: 112 },
});
