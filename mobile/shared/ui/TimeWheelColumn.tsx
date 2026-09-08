import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { timeWheelSlots } from '@/shared/constants/timeWheel';
import type { useTimeWheel } from '@/shared/hooks/useTimeWheel';
import type { AppLanguage } from '@/shared/i18n/language';
import { formatTimePart } from '@/shared/utils/timeWheel';
import { styles } from './TimeWheelColumn.styles';
import { TimeWheelItem } from './TimeWheelItem';

type Props = {
  wheel: ReturnType<typeof useTimeWheel>;
  label: string;
  hint: string;
  language: AppLanguage;
  scale: number;
  reduceMotion: boolean;
  testID: string;
};

export function TimeWheelColumn({
  wheel,
  label,
  hint,
  language,
  scale,
  reduceMotion,
  testID,
}: Props) {
  return (
    <GestureDetector gesture={wheel.gesture}>
      <View
        style={styles.column}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityLanguage={language}
        accessibilityHint={hint}
        accessibilityState={{ disabled: wheel.disabled }}
        accessibilityValue={{
          min: 0,
          max: wheel.count - 1,
          now: wheel.value,
          text: formatTimePart(wheel.value),
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === 'increment') {
            wheel.adjust(1);
          }

          if (nativeEvent.actionName === 'decrement') {
            wheel.adjust(-1);
          }
        }}
        testID={testID}
      >
        <View
          style={styles.artwork}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {timeWheelSlots.map((slot) => (
            <TimeWheelItem
              key={slot}
              position={wheel.position}
              count={wheel.count}
              slot={slot}
              scale={scale}
              reduceMotion={reduceMotion}
            />
          ))}
        </View>
      </View>
    </GestureDetector>
  );
}
