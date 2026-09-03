import { useMemo } from 'react';
import { View } from 'react-native';
import { Circle, Path, Svg } from 'react-native-svg';

import { createDailyRhythmChartModel } from '@/features/today/utils/createDailyRhythmChartModel';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { UnavailableNumericValue } from '@/shared/ui/UnavailableNumericValue';

import { styles } from './DailyRhythmCard.styles';

type DailyRhythmCardProps = {
  completeDescription: string;
  eveningLabel: string;
  eveningWeight: string;
  fonts: LocalizedFontFamilies;
  missingValueLabel: string;
  morningLabel: string;
  morningWeight: string;
  previousEveningLabel: string;
  previousEveningWeight: string | null;
  title: string;
  weightUnit: AppWeightUnit;
};

export function DailyRhythmCard({
  completeDescription,
  eveningLabel,
  eveningWeight,
  fonts,
  missingValueLabel,
  morningLabel,
  morningWeight,
  previousEveningLabel,
  previousEveningWeight,
  title,
  weightUnit,
}: DailyRhythmCardProps) {
  const chartModel = useMemo(
    () =>
      createDailyRhythmChartModel(
        [previousEveningWeight, morningWeight, eveningWeight],
        weightUnit,
      ),
    [eveningWeight, morningWeight, previousEveningWeight, weightUnit],
  );
  const labels = [previousEveningLabel, morningLabel, eveningLabel] as const;
  const description = previousEveningWeight === null ? null : completeDescription;
  const accessibilityLabel = `${title}。${chartModel.points
    .map((point, index) => `${labels[index]} ${point.displayValue ?? missingValueLabel}`)
    .join('。')}${description ? `。${description}` : ''}`;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessible
      style={[styles.container, description === null && styles.containerWithoutDescription]}
      testID="today.daily-rhythm"
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <ScriptAwareText fonts={fonts} style={styles.title} weight="medium">
          {title}
        </ScriptAwareText>

        <View style={styles.chartArea}>
          <Svg height={48} preserveAspectRatio="none" viewBox="0 0 300 48" width="100%">
            {chartModel.paths.map((path) => (
              <Path
                d={path}
                fill="none"
                key={path}
                stroke={colors.brandText}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
              />
            ))}
            {chartModel.points.map((point, index) =>
              point.hasValue ? (
                <Circle
                  cx={point.x}
                  cy={point.y}
                  fill={index === 1 ? colors.morningAccent : colors.eveningAccent}
                  key={`point-${point.x}`}
                  r={5}
                  stroke={colors.surface}
                  strokeWidth={2}
                />
              ) : (
                <Circle
                  cx={point.x}
                  cy={point.y}
                  fill={colors.surface}
                  key={`point-${point.x}`}
                  opacity={0.7}
                  r={4.5}
                  stroke={colors.textSecondary}
                  strokeDasharray="2 2"
                  strokeWidth={1.5}
                />
              ),
            )}
          </Svg>
        </View>

        <View style={styles.labelsRow}>
          {chartModel.points.map((point, index) => (
            <View key={labels[index]} style={styles.labelColumn}>
              <ScriptAwareText fonts={fonts} style={styles.stageLabel}>
                {labels[index]}
              </ScriptAwareText>
              {point.displayValue === null ? (
                <UnavailableNumericValue style={styles.valueLabel} />
              ) : (
                <ScriptAwareText fonts={fonts} style={styles.valueLabel} weight="medium">
                  {point.displayValue}
                </ScriptAwareText>
              )}
            </View>
          ))}
        </View>

        {description ? (
          <ScriptAwareText fonts={fonts} style={styles.description}>
            {description}
          </ScriptAwareText>
        ) : null}
      </View>
    </View>
  );
}
