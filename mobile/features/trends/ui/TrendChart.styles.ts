import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { colors } from '@/shared/constants/designTokens';
import { chartFrame } from '../model/trendChart';
import type { TrendPeriod } from '../model/trendRange';

type DatePositionInput = {
  x: number;
  width: number;
  period: TrendPeriod;
  last: boolean;
};

// SVG 与原生文字共享同一容器坐标系。模型给出绘图坐标，这里只负责文字的布局偏移。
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

/** 将 15 高的刻度文字行以网格线 y 为中心摆放；不修改网格本身的位置。 */
export function axisPosition(y: number): TextStyle {
  return { top: y - 7.5 };
}

/**
 * 日期文字通常围绕数据点 x 居中；月末标签贴容器右侧摆放，避免文字越过右边界。
 * 该偏移仅影响标签槽位，月末记录的横坐标仍由完整月份的日期索引决定。
 */
export function datePosition({ x, width, period, last }: DatePositionInput): ViewStyle {
  const labelWidth = period === 'week' ? 26 : 42;

  return {
    left: period === 'month' && last ? width - labelWidth : x - labelWidth / 2,
    top: period === 'week' ? 176 : 180,
    width: labelWidth,
    height: period === 'week' ? 18 : 16,
  };
}
