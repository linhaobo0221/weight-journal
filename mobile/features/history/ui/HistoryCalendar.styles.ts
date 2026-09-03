import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderColor: colors.divider,
    borderRadius: 24,
    borderWidth: 1,
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  dayCell: {
    alignItems: 'center',
    height: 46,
    justifyContent: 'center',
    width: `${100 / 7}%`,
  },
  dayCellPressed: {
    opacity: 0.55,
  },
  dayContent: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: 10,
    borderWidth: 1,
    gap: 2,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  dayContentSelected: {
    backgroundColor: colors.controlSubtle,
    borderColor: colors.brand,
  },
  dayLabel: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  dayLabelSelected: {
    color: colors.brand,
  },
  eveningDot: {
    backgroundColor: colors.eveningAccent,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  legend: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    minHeight: 22,
    paddingTop: 3,
  },
  legendDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  legendItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  legendLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  markerPlaceholder: {
    height: 4,
    width: 14,
  },
  morningDot: {
    backgroundColor: colors.morningAccent,
  },
  weekday: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    width: `${100 / 7}%`,
  },
  weekdays: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 34,
    width: '100%',
  },
});
