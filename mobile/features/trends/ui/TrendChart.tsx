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

/**
 * 趋势图的绘制与交互容器，接收同一份 TrendPresentation，不直接读取业务记录。
 *
 * SVG 从后向前依次绘制选中带、网格、晨晚折线、记录点；原生 AppText 覆盖在文字层，
 * 复用项目的中日英字体与数字字体。几何计算在 buildTrendChart，触摸选择在 useTrendSelection。
 * 整个图作为一个可逐日调整的读屏控件，装饰与重复文字不单独进入无障碍阅读顺序。
 */
export function TrendChart({ view, copy, enabled, onSelect }: Props) {
  // 首帧使用基准宽度，onLayout 后按实际容器宽度重算；不会拉伸一个固定尺寸位图。
  const [width, setWidth] = useState<number>(chartFrame.width);

  const { fontScale } = useWindowDimensions();

  // 周期、极值、单位或字号变化可能改变刻度文字宽度，需要重新测量左侧留白。
  // 当前选中日期不属于 key，拖动时不会反复清空测量结果或改变纵轴范围。
  const axisKey = `${view.data.period}:${view.data.minimum}:${view.data.maximum}:${view.weightUnit}:${fontScale}`;

  const [axis, setAxis] = useState({ key: axisKey, width: 30 });

  if (axis.key !== axisKey) {
    setAxis({ key: axisKey, width: 30 });
  }

  const axisWidth = axis.key === axisKey ? axis.width : 30;

  // 选日只更新呈现中的 selectedIndex，data 引用仍相同，因此可复用已算好的路径和刻度。
  const chart = useMemo(
    () => buildTrendChart({ data: view.data, unit: view.weightUnit, width, axisWidth }),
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
          // 读屏的逐日增减复用与手势相同的 onSelect，首尾做边界限制。
          if (!enabled) {
            return;
          }

          let offset = 0;

          if (event.nativeEvent.actionName === 'increment') {
            offset = 1;
          } else if (event.nativeEvent.actionName === 'decrement') {
            offset = -1;
          }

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
              // 颜色绑定晨晚时段，而不是曲线的上下位置；交叉后仍保留原颜色。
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

          {/* 圆点独立于路径绘制：只有一天或存在断档时，孤立的真实记录也保留圆点。 */}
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

                // 用实际排版宽度扩展左侧留白，同一组刻度只增不减，避免测量来回抖动。
                // key 检查会忽略上一组标签迟到的布局事件；新 key 时再恢复默认宽度。
                if (line) {
                  setAxis((current) =>
                    current.key === axisKey && line.width > current.width
                      ? { key: axisKey, width: Math.ceil(line.width) }
                      : current,
                  );
                }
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
                style={[
                  styles.date,
                  datePosition({ x: date.x, width, period: view.data.period, last }),
                ]}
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
