import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  statistics: { gap: 10 },

  row: { flexDirection: 'row', gap: 10 },

  // Source label y=9 h=20; value y=31 h=30; bottom=7, producing 68 without a height cap.
  card: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 9,
    paddingBottom: 7,
    gap: 2,
    borderRadius: 18,
    backgroundColor: colors.white,
  },

  labelSlot: { paddingVertical: 1.5 },

  label: { fontSize: 12, lineHeight: 17, color: colors.muted },

  valueSlot: { paddingVertical: 0.5 },

  value: { fontSize: 21, lineHeight: 29, color: colors.ink },
});
