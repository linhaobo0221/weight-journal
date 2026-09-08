import { StyleSheet } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  table: { backgroundColor: colors.white, borderRadius: radii.card, overflow: 'hidden' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 13,
    paddingTop: 10,
    paddingBottom: 6,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 13,
    paddingVertical: 13,
  },

  // At the 345 pt source width the column origins are 16 / 84 / 162 / 240 / 320.
  dateColumn: { flexGrow: 68, flexBasis: 0 },

  weightColumn: { flexGrow: 78, flexBasis: 0 },

  deltaColumn: { flexGrow: 80, flexBasis: 0 },

  arrowColumn: { width: 12 },

  lastHeaderColumn: { flexGrow: 92, flexBasis: 0 },

  headerLabel: {
    fontSize: 12,
    lineHeight: 17,
    paddingVertical: 2.5,
    color: colors.muted,
    paddingRight: 6,
  },

  morning: { color: colors.action },

  evening: { color: colors.chartBlue },

  date: { fontSize: 12, lineHeight: 18, paddingVertical: 1, paddingRight: 10, color: colors.ink },

  weight: { fontSize: 16, lineHeight: 22, paddingVertical: 4, paddingRight: 12, color: colors.ink },

  delta: {
    fontSize: 13,
    lineHeight: 18,
    paddingVertical: 3,
    paddingRight: 10,
    color: colors.muted,
  },

  arrow: { fontSize: 18, lineHeight: 25, color: colors.muted, textAlign: 'center' },

  divider: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 0,
    height: 1,
    backgroundColor: colors.line,
  },

  pressed: { backgroundColor: colors.paper },
});
