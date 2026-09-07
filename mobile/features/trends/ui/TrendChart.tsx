import { useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { colors } from '@/shared/constants/designTokens';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { useTrendSelection } from '../hooks/useTrendSelection';
import { buildTrendChart, chartFrame } from '../model/trendChart';
import type { TrendPresentation } from '../model/trendPresentation';
import { axisPosition, datePosition, styles } from './TrendChart.styles';
import { TrendPoint } from './TrendPoint';

const AnimatedRect = Animated.createAnimatedComponent(Rect);
type Props = {
  view: TrendPresentation;
  copy: Translations['trends'];
  enabled: boolean;
  onSelect: (index: number) => void;
};

export function TrendChart({ view, copy, enabled, onSelect }: Props) {
  const [width, setWidth] = useState<number>(chartFrame.width);
  const { fontScale } = useWindowDimensions();
  const axisKey = `${view.data.period}:${view.data.minimum}:${view.data.maximum}:${view.weightUnit}:${fontScale}`;
  const [axis, setAxis] = useState({ key: axisKey, width: 30 });
  if (axis.key !== axisKey) setAxis({ key: axisKey, width: 30 });
  const axisWidth = axis.key === axisKey ? axis.width : 30;
  const chart = useMemo(
    () => buildTrendChart(view.data, view.weightUnit, width, axisWidth),
    [view.data, view.weightUnit, width, axisWidth],
  );
  const selection = useTrendSelection({
    index: view.selectedIndex,
    count: view.data.days.length,
    width,
    geometry: chart.geometry,
    enabled,
    onSelect,
    scope: `${view.data.period}:${view.data.range.start}`,
  });
  return (
    <GestureDetector gesture={selection.gesture}>
      <View
        collapsable={false}
        style={styles.chart}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={copy.selectDate}
        accessibilityHint={copy.selectDateHint}
        accessibilityState={{ disabled: !enabled }}
        accessibilityValue={{
          min: 0,
          max: view.data.days.length - 1,
          now: view.selectedIndex,
          text: `${view.date}, ${view.morning}, ${view.evening}`,
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => {
          if (!enabled) return;
          const offset =
            event.nativeEvent.actionName === 'increment'
              ? 1
              : event.nativeEvent.actionName === 'decrement'
                ? -1
                : 0;
          onSelect(Math.max(0, Math.min(view.data.days.length - 1, view.selectedIndex + offset)));
        }}
        testID="trends-chart"
      >
        <Svg
          width={width}
          height={chartFrame.height}
          style={styles.plot}
          pointerEvents="none"
          accessible={false}
        >
          <AnimatedRect
            animatedProps={selection.bandProps}
            y={3}
            width={chart.geometry.bandWidth}
            height={chart.geometry.bandHeight}
            rx={chart.geometry.bandRadius}
            fill={colors.mist}
          />
          {chart.ticks.map((tick) => (
            <Line
              key={tick.index}
              x1={chart.gridLeft}
              x2={width - chartFrame.right}
              y1={tick.y}
              y2={tick.y}
              stroke={colors.line}
              strokeWidth={1}
              strokeDasharray="3 5"
            />
          ))}
          {chart.series
            .filter((series) => series.points.length > 1)
            .map((series) => {
              const color = series.period === 'morning' ? colors.action : colors.chartBlue;
              return (
                <Path
                  key={series.period}
                  d={series.path}
                  fill="none"
                  stroke={color}
                  strokeWidth={chart.geometry.lineWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}
          {chart.series.flatMap((series) =>
            series.points.map((point) => (
              <TrendPoint
                key={`${series.period}-${point.date}`}
                {...point}
                selected={selection.selected}
                color={series.period === 'morning' ? colors.action : colors.chartBlue}
                radius={chart.geometry.pointRadius}
                selectedRadius={chart.geometry.selectedRadius}
                strokeWidth={chart.geometry.pointStroke}
              />
            )),
          )}
        </Svg>
        <View
          pointerEvents="none"
          style={styles.labels}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {chart.ticks.map((tick) => (
            <AppText
              key={tick.index}
              language={view.language}
              style={[styles.axis, axisPosition(tick.y)]}
              onTextLayout={(event) => {
                const line = event.nativeEvent.lines[0];
                if (line)
                  setAxis((current) =>
                    current.key === axisKey && line.width > current.width
                      ? { key: axisKey, width: Math.ceil(line.width) }
                      : current,
                  );
              }}
            >
              {tick.label}
            </AppText>
          ))}
          {chart.dates.map((date, position) => {
            const selected = date.index === view.selectedIndex;
            const week = view.data.period === 'week';
            const last = position === chart.dates.length - 1;
            return (
              <View
                key={date.date}
                style={[styles.date, datePosition(date.x, width, view.data.period, last)]}
              >
                <AppText
                  language={view.language}
                  weight={week && selected ? 'bold' : 'regular'}
                  style={[
                    week ? styles.weekLabel : styles.monthLabel,
                    !week && last && styles.lastLabel,
                    week && selected && styles.selected,
                  ]}
                >
                  {week ? date.date.slice(8) : date.date.slice(5).replace('-', '/')}
                </AppText>
              </View>
            );
          })}
        </View>
      </View>
    </GestureDetector>
  );
}
