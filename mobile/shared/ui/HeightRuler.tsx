import { useState } from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import RulerIndicator from '@/assets/shared/ruler-indicator.svg';
import RulerTicks from '@/assets/shared/ruler-ticks.svg';
import { colors } from '@/shared/constants/designTokens';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import type { useRuler } from '@/shared/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import {
  getIndicatorPosition,
  getTilePosition,
  getTrackPosition,
  styles,
} from './HeightRuler.styles';
import { HeightRulerLabel } from './HeightRulerLabel';

type Props = Readonly<{
  ruler: ReturnType<typeof useRuler>;
  language: AppLanguage;
  label: string;
  hint: string;
  valueCm: number;
  minCm: number;
  maxCm: number;
  valueText?: string;
  disabled?: boolean;
  onAdjust: (direction: 1 | -1) => void;
}>;

/** 视窗采用实际宽度，选中线固定，刻度底端对齐并随手势移动。 */
export function HeightRuler({
  ruler,
  language,
  label,
  hint,
  valueCm,
  minCm,
  maxCm,
  valueText,
  disabled = false,
  onAdjust,
}: Props) {
  const [width, setWidth] = useState(0);

  const tiles = Array.from(
    { length: Math.ceil((maxCm - minCm) / measurementRuler.tileSteps) },
    (_, index) => index,
  );

  const labels = Array.from(
    { length: Math.floor((maxCm - minCm) / measurementRuler.labelStep) + 1 },
    (_, index) => minCm + index * measurementRuler.labelStep,
  );

  return (
    <GestureDetector gesture={ruler.gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLanguage={language}
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityState={{ disabled }}
        accessibilityValue={{
          min: minCm,
          max: maxCm,
          now: valueText === undefined ? valueCm : undefined,
          text: valueText ?? `${valueCm} cm`,
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (disabled) {
            return;
          }

          if (nativeEvent.actionName === 'increment') {
            onAdjust(1);
          }

          if (nativeEvent.actionName === 'decrement') {
            onAdjust(-1);
          }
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
            <Animated.View
              style={[styles.track, getTrackPosition({ width, minCm, maxCm }), ruler.trackStyle]}
            >
              <View style={styles.ticks}>
                {tiles.map((index) => (
                  <View
                    key={index}
                    style={[
                      styles.tile,
                      getTilePosition(index),
                      index === tiles.length - 1 && styles.lastTile,
                    ]}
                  >
                    <RulerTicks
                      width={measurementRuler.tileSvgWidth}
                      height={measurementRuler.tileHeight}
                      color={colors.rulerTick}
                      style={styles.tileArtwork}
                    />
                  </View>
                ))}
              </View>

              {labels.map((heightCm) => (
                <HeightRulerLabel
                  key={heightCm}
                  heightCm={heightCm}
                  minCm={minCm}
                  position={ruler.position}
                  focusEnabled={ruler.focusEnabled}
                />
              ))}
            </Animated.View>

            <RulerIndicator
              width={measurementRuler.indicatorWidth}
              height={measurementRuler.indicatorHeight}
              color={colors.rulerTick}
              style={[styles.indicator, getIndicatorPosition(width)]}
            />
          </View>
        )}
      </View>
    </GestureDetector>
  );
}
