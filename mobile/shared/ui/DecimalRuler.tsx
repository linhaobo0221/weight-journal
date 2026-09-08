import { useState } from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import RulerIndicator from '@/assets/shared/ruler-indicator.svg';
import { decimalRuler } from '@/shared/constants/decimalRuler';
import { colors } from '@/shared/constants/designTokens';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import type { useRuler } from '@/shared/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import { getDecimalIndicatorPosition, styles } from './DecimalRuler.styles';
import { DecimalRulerLabel } from './DecimalRulerLabel';
import { DecimalRulerTile } from './DecimalRulerTile';

type Props = Readonly<{
  ruler: ReturnType<typeof useRuler>;
  language: AppLanguage;
  label: string;
  hint: string;
  unit: string;
  value: number;
  minTick: number;
  maxTick: number;
  valueText?: string;
  disabled?: boolean;
  onAdjust: (direction: 1 | -1) => void;
}>;

/** 可见窗口由实际布局宽度决定，与可选数值范围无关。 */
export function DecimalRuler({
  ruler,
  language,
  label,
  hint,
  unit,
  value,
  minTick,
  maxTick,
  valueText,
  disabled = false,
  onAdjust,
}: Props) {
  const [width, setWidth] = useState(0);

  const tileCount = Math.ceil(width / measurementRuler.tileWidth) + 2;
  // 两端额外保留标签槽位，避免放大中的字形在视窗内被回收。
  const labelCount = Math.ceil(width / (decimalRuler.labelStep * measurementRuler.tickWidth)) + 4;
  // 槽位身份保持稳定，不以不断变化的显示值作为组件身份。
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
        accessibilityState={{ disabled }}
        accessibilityValue={{
          min: minTick / decimalRuler.ticksPerUnit,
          max: maxTick / decimalRuler.ticksPerUnit,
          now: valueText === undefined ? value / decimalRuler.ticksPerUnit : undefined,
          text: valueText ?? `${(value / decimalRuler.ticksPerUnit).toFixed(1)} ${unit}`,
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === 'increment') {
            onAdjust(1);
          }

          if (nativeEvent.actionName === 'decrement') {
            onAdjust(-1);
          }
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
            <View style={styles.marks}>
              {tileSlots.map((slot) => (
                <DecimalRulerTile
                  key={slot}
                  slot={slot}
                  count={tileCount}
                  width={width}
                  minTick={minTick}
                  maxTick={maxTick}
                  position={ruler.position}
                />
              ))}

              <RulerIndicator
                width={measurementRuler.indicatorWidth}
                height={measurementRuler.indicatorHeight}
                color={colors.rulerTick}
                style={[styles.indicator, getDecimalIndicatorPosition(width)]}
              />
            </View>

            {labelSlots.map((slot) => (
              <DecimalRulerLabel
                key={slot}
                slot={slot}
                count={labelCount}
                width={width}
                minTick={minTick}
                maxTick={maxTick}
                position={ruler.position}
                focusEnabled={ruler.focusEnabled}
              />
            ))}
          </View>
        )}
      </View>
    </GestureDetector>
  );
}
