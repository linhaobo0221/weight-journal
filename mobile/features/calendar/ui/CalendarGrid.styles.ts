import { StyleSheet } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // 设计网格：星期从 y=10 开始，日期从 y=38 开始；五行结束于 y=318，底部留白 16 pt。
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
