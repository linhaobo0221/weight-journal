import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { rhythmChart } from '@/features/today/constants/rhythmChart';
import { rhythmGeometry } from '@/features/today/model/rhythmGeometry';
import type { TodayPresentation } from '@/features/today/model/todayPresentation';
import { colors } from '@/shared/constants/designTokens';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './TodayRhythmChart.styles';

const pointKeys = ['lastNight', 'thisMorning', 'tonight'] as const;

type Props = {
  language: AppLanguage;
  rhythm: TodayPresentation['rhythm'];
};

/** Available readings keep their own dots; the connecting line requires all three readings. */
export function TodayRhythmChart({ language, rhythm }: Props) {
  const [width, setWidth] = useState(0);

  const geometry = rhythmGeometry(rhythm.values, width);

  return (
    <View
      style={styles.chart}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      testID="today-rhythm"
    >
      <View style={styles.row}>
        {pointKeys.map((key, index) => (
          <View key={key} style={[styles.column, styles.valueSlot]}>
            <AppText language="en" weight="medium" numberOfLines={1} style={styles.value}>
              {rhythm.displays[index]}
            </AppText>
          </View>
        ))}
      </View>

      <View
        style={styles.plot}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {geometry && (
          <Svg width="100%" height={rhythmChart.height} testID="today-rhythm-plot">
            {geometry.line !== null && (
              <Polyline
                points={geometry.line}
                stroke={colors.chartLine}
                strokeWidth={rhythmChart.lineWidth}
                fill="none"
                strokeLinejoin="round"
                testID="today-rhythm-line"
              />
            )}

            {geometry.points.map((point) => (
              <Circle
                key={pointKeys[point.index]}
                cx={point.x}
                cy={point.y}
                r={rhythmChart.pointRadius}
                fill={point.index === 1 ? colors.action : colors.chartBlue}
              />
            ))}
          </Svg>
        )}
      </View>

      <View style={styles.row}>
        {pointKeys.map((key, index) => (
          <View key={key} style={[styles.column, styles.labelSlot]}>
            <AppText
              language={language}
              numberOfLines={1}
              style={[styles.label, index === 1 && styles.morning]}
            >
              {rhythm.labels[index]}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
