import { View } from 'react-native';
import { Circle, Line, Path, Svg, Text as SvgText } from 'react-native-svg';

import { TREND_PERIODS, type TrendPeriod } from '@/features/trends/types';
import { colors, dataFontFamilies, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TrendChartCard.styles';

const WEEK_MORNING_PATH =
  'M37.25 111.25C56.82 105.87 68.55 93.75 82.25 97.79C98.88 103.17 109.64 84.33 127.25 81.63C144.86 78.94 155.62 91.06 172.25 85.67C189.86 78.94 201.6 61.44 219.21 65.48C237.79 70.87 248.55 56.06 264.21 52.02C281.82 46.63 295.51 49.33 307.25 41.25';
const WEEK_EVENING_PATH =
  'M36.75 100.75C58.27 93.04 68.05 81.48 81.75 87.26C99.36 94.97 111.1 69.92 126.75 73.77C145.34 79.55 158.05 54.5 171.75 60.28C189.36 67.99 201.1 46.79 218.71 50.65C236.32 54.5 250.01 35.23 263.71 39.08C281.32 42.94 295.99 27.52 306.75 31.37';
const MONTH_MORNING_PATH =
  'M37 112C60 106 76 94 95 99C117 105 132 84 151 81C173 78 191 69 211 72C235 75 252 58 271 53C288 49 298 42 306 36';
const MONTH_EVENING_PATH =
  'M37 98C59 91 76 82 95 86C116 91 134 71 152 69C174 66 192 56 212 60C235 63 253 45 272 42C288 38 299 31 306 26';

type TrendChartCardProps = {
  axisLabels: readonly [string, string, string];
  comparisonLabel: string;
  eveningLegend: string;
  fonts: LocalizedFontFamilies;
  morningLegend: string;
  period: TrendPeriod;
  periodLabel: string;
  recordCountLabel: string;
};

type LegendItemProps = {
  color: string;
  fonts: LocalizedFontFamilies;
  label: string;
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

export function TrendChartCard({
  axisLabels,
  comparisonLabel,
  eveningLegend,
  fonts,
  morningLegend,
  period,
  periodLabel,
  recordCountLabel,
}: TrendChartCardProps) {
  const morningPath = period === TREND_PERIODS.WEEK ? WEEK_MORNING_PATH : MONTH_MORNING_PATH;
  const eveningPath = period === TREND_PERIODS.WEEK ? WEEK_EVENING_PATH : MONTH_EVENING_PATH;

  return (
    <View style={styles.card} testID="trends.chart">
      <View style={styles.header}>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.period} weight="medium">
          {periodLabel}
        </ScriptAwareText>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.comparison}>
          {comparisonLabel}
        </ScriptAwareText>
      </View>

      <View style={styles.chartArea}>
        <Svg
          accessibilityElementsHidden
          height={160}
          importantForAccessibility="no-hide-descendants"
          viewBox="0 0 313 160"
          width="100%"
        >
          <Line stroke={colors.divider} strokeWidth={1} x1={36} x2={306} y1={30} y2={30} />
          <Line stroke={colors.divider} strokeWidth={1} x1={36} x2={306} y1={80} y2={80} />
          <Line stroke={colors.divider} strokeWidth={1} x1={36} x2={306} y1={130} y2={130} />
          <Line
            stroke={colors.brand}
            strokeDasharray="4 4"
            strokeWidth={1.5}
            x1={36}
            x2={306}
            y1={150}
            y2={150}
          />
          <SvgText
            fill={colors.textSecondary}
            fontFamily={dataFontFamilies.regular}
            fontSize={13}
            x={8}
            y={34}
          >
            {axisLabels[0]}
          </SvgText>
          <SvgText
            fill={colors.textSecondary}
            fontFamily={dataFontFamilies.regular}
            fontSize={13}
            x={8}
            y={84}
          >
            {axisLabels[1]}
          </SvgText>
          <SvgText
            fill={colors.textSecondary}
            fontFamily={dataFontFamilies.regular}
            fontSize={13}
            x={8}
            y={134}
          >
            {axisLabels[2]}
          </SvgText>
          <Path
            d={eveningPath}
            fill="none"
            opacity={0.6}
            stroke={colors.textSecondary}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
          <Path
            d={morningPath}
            fill="none"
            stroke={colors.brand}
            strokeLinecap="round"
            strokeWidth={2.5}
          />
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
