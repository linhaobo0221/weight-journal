import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // 按产品修订：日期 / 差额 / 体重起点为 y=3/24/38，自然行高合计 56 pt。
  cell: { flex: 1, paddingTop: 3, borderRadius: 10 },

  // 仅日期的 Figma 单元格：20 pt 日期从 y=3 开始，底部留白 33 pt。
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
