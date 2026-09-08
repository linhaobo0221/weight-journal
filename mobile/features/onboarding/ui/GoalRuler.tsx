import { useState } from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import RulerIndicator from '@/assets/onboarding/ruler-indicator.svg';
import { goalRuler } from '@/features/onboarding/constants/goalRuler';
import { measurementRuler } from '@/features/onboarding/constants/measurementRuler';
import type { useRuler } from '@/features/onboarding/hooks/useRuler';
import { goalMinTick, goalTicksPerUnit } from '@/features/onboarding/model/goalWeight';
import { colors } from '@/shared/constants/designTokens';
import type { AppLanguage } from '@/shared/i18n/language';
import { getGoalIndicatorPosition, styles } from './GoalRuler.styles';
import { GoalRulerLabel } from './GoalRulerLabel';
import { GoalRulerTile } from './GoalRulerTile';

type Props = {
  ruler: ReturnType<typeof useRuler>;
  language: AppLanguage;
  label: string;
  hint: string;
  unit: string;
  value: number;
  maxTick: number;
  onAdjust: (direction: 1 | -1) => void;
};

/** The visible window is bounded by layout width, independent of the selectable mass range. */
export function GoalRuler({ ruler, language, label, hint, unit, value, maxTick, onAdjust }: Props) {
  const [width, setWidth] = useState(0);

  const tileCount = Math.ceil(width / measurementRuler.tileWidth) + 2;
  // Keep extra labels beyond both edges so a growing glyph never recycles inside the viewport.
  const labelCount = Math.ceil(width / (goalRuler.labelStep * measurementRuler.tickWidth)) + 4;
  // Identity belongs to a reusable physical slot, rather than its changing displayed value.
  const tileSlots = Array.from({ length: tileCount }, (_, slot) => slot);
  const labelSlots = Array.from({ length: labelCount }, (_, slot) => slot);

  return (
    <GestureDetector gesture={ruler.gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLanguage={language}
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityValue={{
          min: goalMinTick / goalTicksPerUnit,
          max: maxTick / goalTicksPerUnit,
          now: value / goalTicksPerUnit,
          text: `${(value / goalTicksPerUnit).toFixed(1)} ${unit}`,
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === 'increment') onAdjust(1);

          if (nativeEvent.actionName === 'decrement') onAdjust(-1);
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.viewport}
        testID="goal-ruler"
      >
        {width > 0 && (
          <View
            pointerEvents="none"
            style={styles.artwork}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {tileSlots.map((slot) => (
              <GoalRulerTile
                key={slot}
                slot={slot}
                count={tileCount}
                width={width}
                maxTick={maxTick}
                position={ruler.position}
              />
            ))}

            {labelSlots.map((slot) => (
              <GoalRulerLabel
                key={slot}
                slot={slot}
                count={labelCount}
                width={width}
                maxTick={maxTick}
                position={ruler.position}
                focusEnabled={ruler.focusEnabled}
              />
            ))}

            <RulerIndicator
              width={measurementRuler.indicatorWidth}
              height={measurementRuler.indicatorHeight}
              color={colors.rulerTick}
              style={[styles.indicator, getGoalIndicatorPosition(width)]}
            />
          </View>
        )}
      </View>
    </GestureDetector>
  );
}
