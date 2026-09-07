import { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, type CircleProps, Polyline } from 'react-native-svg';
import { rhythmChart } from '@/features/today/constants/rhythmChart';
import { rhythmGeometry } from '@/features/today/model/rhythmGeometry';
import type { TodayPresentation } from '@/features/today/model/todayPresentation';
import { colors } from '@/shared/constants/designTokens';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './TodayRhythmChart.styles';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const pointKeys = ['lastNight', 'thisMorning', 'tonight'] as const;
type Props = {
  language: AppLanguage;
  rhythm: TodayPresentation['rhythm'];
  morningPointProps: Partial<CircleProps>;
  eveningPointProps: Partial<CircleProps>;
};

/** Missing any reading removes the whole plot, while numeric rows retain their normal positions. */
export function TodayRhythmChart({
  language,
  rhythm,
  morningPointProps,
  eveningPointProps,
}: Props) {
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
          <View key={key} style={styles.column}>
            <AppText
              language="en"
              weight="medium"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={styles.value}
            >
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
          <Svg width="100%" height={rhythmChart.height} testID="today-rhythm-line">
            <Polyline
              points={geometry.line}
              stroke={colors.chartLine}
              strokeWidth={rhythmChart.lineWidth}
              fill="none"
              strokeLinejoin="round"
            />
            {geometry.points.map((point, index) => (
              <AnimatedCircle
                key={pointKeys[index]}
                cx={point.x}
                cy={point.y}
                r={rhythmChart.pointRadius}
                fill={index === 1 ? colors.action : colors.chartBlue}
                animatedProps={
                  index === 1 ? morningPointProps : index === 2 ? eveningPointProps : undefined
                }
              />
            ))}
          </Svg>
        )}
      </View>
      <View style={styles.row}>
        {pointKeys.map((key, index) => (
          <View key={key} style={styles.column}>
            <AppText language={language} style={[styles.label, index === 1 && styles.morning]}>
              {rhythm.labels[index]}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
