import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { timeWheelSlots } from '@/features/onboarding/constants/timeWheel';
import type { useTimeWheel } from '@/features/onboarding/hooks/useTimeWheel';
import { formatTimePart } from '@/features/onboarding/model/reminderTime';
import type { AppLanguage } from '@/shared/i18n/language';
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
