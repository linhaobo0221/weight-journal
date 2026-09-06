import { useState } from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import RulerIndicator from '@/assets/onboarding/ruler-indicator.svg';
import RulerPointer from '@/assets/onboarding/ruler-pointer.svg';
import RulerTicks from '@/assets/onboarding/ruler-ticks.svg';
import { heightRuler } from '@/features/onboarding/constants/heightRuler';
import type { useHeightRuler } from '@/features/onboarding/hooks/useHeightRuler';
import { heightRange } from '@/features/onboarding/model/height';
import { colors } from '@/shared/constants/designTokens';
import type { AppLanguage } from '@/shared/i18n/language';
import {
  getIndicatorPosition,
  getPointerPosition,
  getTilePosition,
  getTrackPosition,
  styles,
} from './HeightRuler.styles';
import { HeightRulerLabel } from './HeightRulerLabel';

type Props = {
  ruler: ReturnType<typeof useHeightRuler>;
  language: AppLanguage;
  label: string;
  hint: string;
  value: number;
  onAdjust: (direction: 1 | -1) => void;
};

const tiles = Array.from(
  { length: Math.ceil((heightRange.max - heightRange.min) / heightRuler.tileSteps) },
  (_, i) => i,
);
const labels = Array.from(
  { length: (heightRange.max - heightRange.min) / heightRuler.labelStepCm + 1 },
  (_, i) => heightRange.min + i * heightRuler.labelStepCm,
);

/** An actual-width viewport keeps the exported pointer fixed while the tick strip moves. */
export function HeightRuler({ ruler, language, label, hint, value, onAdjust }: Props) {
  const [width, setWidth] = useState(0);
  return (
    <GestureDetector gesture={ruler.gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLanguage={language}
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityValue={{
          min: heightRange.min,
          max: heightRange.max,
          now: value,
          text: `${value} cm`,
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === 'increment') onAdjust(1);
          if (nativeEvent.actionName === 'decrement') onAdjust(-1);
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.viewport}
        testID="height-ruler"
      >
        {width > 0 && (
          <View
            pointerEvents="none"
            style={styles.artwork}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Animated.View style={[styles.track, getTrackPosition(width), ruler.trackStyle]}>
              <View style={styles.ticks}>
                {tiles.map((index) => (
                  <RulerTicks
                    key={index}
                    width={heightRuler.tileSvgWidth}
                    height={heightRuler.tileHeight}
                    color={colors.rulerTick}
                    style={[styles.tile, getTilePosition(index)]}
                  />
                ))}
              </View>
              {labels.map((cm) => (
                <HeightRulerLabel
                  key={cm}
                  cm={cm}
                  position={ruler.position}
                  focusEnabled={ruler.focusEnabled}
                />
              ))}
            </Animated.View>
            <RulerIndicator
              width={2}
              height={44}
              color={colors.action}
              style={[styles.indicator, getIndicatorPosition(width)]}
            />
            <RulerPointer
              width={13.4142}
              height={8.12132}
              color={colors.action}
              style={[styles.pointer, getPointerPosition(width)]}
            />
          </View>
        )}
      </View>
    </GestureDetector>
  );
}
