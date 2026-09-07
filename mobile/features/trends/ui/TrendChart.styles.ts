import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { colors } from '@/shared/constants/designTokens';
import { chartFrame } from '../model/trendChart';
import type { TrendPeriod } from '../model/trendRange';

export const styles = StyleSheet.create({
  chart: { height: chartFrame.height },
  plot: { ...StyleSheet.absoluteFill },
  labels: { ...StyleSheet.absoluteFill },
  axis: { position: 'absolute', left: 0, fontSize: 11, lineHeight: 15, color: colors.muted },
  date: { position: 'absolute', justifyContent: 'center' },
  weekLabel: { fontSize: 12, lineHeight: 17, color: colors.muted, textAlign: 'center' },
  monthLabel: { fontSize: 10, lineHeight: 14, color: colors.muted, textAlign: 'center' },
  lastLabel: { textAlign: 'right' },
  selected: { color: colors.ink },
});

export function axisPosition(y: number): TextStyle {
  return { top: y - 7.5 };
}

export function datePosition(
  x: number,
  width: number,
  period: TrendPeriod,
  last: boolean,
): ViewStyle {
  const labelWidth = period === 'week' ? 26 : 42;
  return {
    left: period === 'month' && last ? width - labelWidth : x - labelWidth / 2,
    top: period === 'week' ? 176 : 180,
    width: labelWidth,
    height: period === 'week' ? 18 : 16,
  };
}
