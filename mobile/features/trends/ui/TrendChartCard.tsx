import { View } from 'react-native';
import { Circle, Line, Path, Svg, Text as SvgText } from 'react-native-svg';

import type { TrendChartCoordinate, TrendChartModel } from '@/features/trends/types';
import { colors, dataFontFamilies, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import type { WeightDeltaTone } from '@/shared/utils/weightDeltaTone';

import { styles } from './TrendChartCard.styles';

type TrendChartCardProps = {
  axisLabels: readonly [string, string, string];
  chartModel: TrendChartModel;
  comparisonLabel: string;
  comparisonTone: WeightDeltaTone;
  emptyLabel: string;
  eveningLegend: string;
  fonts: LocalizedFontFamilies;
  morningLegend: string;
  periodLabel: string;
  recordCountLabel: string;
};

type LegendItemProps = {
  color: string;
  fonts: LocalizedFontFamilies;
  label: string;
};

type TrendPointSeriesProps = {
  color: string;
  opacity?: number;
  points: readonly TrendChartCoordinate[];
  radius: number;
  strokeWidth: number;
};

function LegendItem({ color, fonts, label }: LegendItemProps) {
  return (
    <View style={styles.legendItem}>
      <Svg
        accessibilityElementsHidden
        height={12}
        importantForAccessibility="no-hide-descendants"
        width={12}
      >
        <Circle cx={6} cy={6} fill={color} r={5.5} />
      </Svg>
      <ScriptAwareText fonts={fonts} style={styles.legendLabel}>
        {label}
      </ScriptAwareText>
    </View>
  );
}

function TrendPointSeries({
  color,
  opacity = 1,
  points,
  radius,
  strokeWidth,
}: TrendPointSeriesProps) {
  return points.map((point) => (
    <Circle
      cx={point.x}
      cy={point.y}
      fill={color}
      key={`${point.x}-${point.y}`}
      opacity={opacity}
      r={radius}
      stroke={colors.background}
      strokeWidth={strokeWidth}
    />
  ));
}

export function TrendChartCard({
  axisLabels,
  chartModel,
  comparisonLabel,
  comparisonTone,
  emptyLabel,
  eveningLegend,
  fonts,
  morningLegend,
  periodLabel,
  recordCountLabel,
}: TrendChartCardProps) {
  const comparisonStyle =
    comparisonTone === 'increase'
      ? styles.comparisonIncrease
      : comparisonTone === 'decrease'
        ? styles.comparisonDecrease
        : styles.comparisonNeutral;
  const chartAccessibilityLabel = chartModel.hasRecordedData
    ? `${periodLabel}。${morningLegend}、${eveningLegend}。${recordCountLabel}`
    : `${periodLabel}。${emptyLabel}`;

  return (
    <View style={styles.card} testID="trends.chart">
      <View style={styles.header}>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.period} weight="medium">
          {periodLabel}
        </ScriptAwareText>
        <ScriptAwareText
          fonts={fonts}
          numberOfLines={1}
          style={[styles.comparison, comparisonStyle]}
        >
          {comparisonLabel}
        </ScriptAwareText>
      </View>

      <View
        accessibilityLabel={chartAccessibilityLabel}
        accessibilityRole="image"
        accessible
        style={styles.chartArea}
      >
        <Svg
          accessibilityElementsHidden
          height={160}
          importantForAccessibility="no-hide-descendants"
          viewBox="0 0 313 160"
          width="100%"
        >
          {chartModel.ticks.map((tick) => (
            <Line
              key={`grid-${tick.y}`}
              stroke={colors.divider}
              strokeWidth={1}
              x1={36}
              x2={306}
              y1={tick.y}
              y2={tick.y}
            />
          ))}
          {chartModel.ticks.map((tick, index) => (
            <SvgText
              fill={colors.textSecondary}
              fontFamily={dataFontFamilies.regular}
              fontSize={13}
              key={`axis-${tick.y}`}
              x={8}
              y={tick.y + 4}
            >
              {axisLabels[index]}
            </SvgText>
          ))}
          {chartModel.evening.paths.map((path) => (
            <Path
              d={path}
              fill="none"
              key={`evening-${path}`}
              opacity={0.6}
              stroke={colors.textSecondary}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
            />
          ))}
          {chartModel.morning.paths.map((path) => (
            <Path
              d={path}
              fill="none"
              key={`morning-${path}`}
              stroke={colors.brand}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
            />
          ))}
          <TrendPointSeries
            color={colors.textSecondary}
            opacity={0.6}
            points={chartModel.evening.points}
            radius={chartModel.pointMetrics.eveningRadius}
            strokeWidth={chartModel.pointMetrics.strokeWidth}
          />
          <TrendPointSeries
            color={colors.brand}
            points={chartModel.morning.points}
            radius={chartModel.pointMetrics.morningRadius}
            strokeWidth={chartModel.pointMetrics.strokeWidth}
          />
          {!chartModel.hasRecordedData ? (
            <SvgText
              fill={colors.textSecondary}
              fontFamily={fonts.regular}
              fontSize={13}
              textAnchor="middle"
              x={171}
              y={84}
            >
              {emptyLabel}
            </SvgText>
          ) : null}
        </Svg>
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItems}>
          <LegendItem color={colors.brand} fonts={fonts} label={morningLegend} />
          <LegendItem color={colors.textSecondary} fonts={fonts} label={eveningLegend} />
        </View>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.recordCount}>
          {recordCountLabel}
        </ScriptAwareText>
      </View>
    </View>
  );
}
