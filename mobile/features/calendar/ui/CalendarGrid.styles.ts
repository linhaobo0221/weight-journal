import { StyleSheet } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // Source grid: weekdays y=10, days y=38; five rows end at y=318, then 16 pt inset.
  card: {
    paddingTop: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderRadius: radii.card,
    backgroundColor: colors.white,
  },

  weekdays: { flexDirection: 'row', marginBottom: 8 },

  weekdaySlot: { flex: 1, paddingVertical: 1.5 },

  weekday: { fontSize: 12, lineHeight: 17, color: colors.muted, textAlign: 'center' },

  week: { flexDirection: 'row', alignItems: 'stretch' },
});
