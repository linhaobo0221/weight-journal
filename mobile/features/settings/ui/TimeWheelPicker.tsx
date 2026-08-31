import { Text, View } from 'react-native';

import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';

import { TimeWheelColumn } from './TimeWheelColumn';
import { styles } from './TimeWheelPicker.styles';

type TimeWheelPickerProps = {
  hour: number;
  hourAccessibilityLabel: string;
  minute: number;
  minuteAccessibilityLabel: string;
  onHourChange: (hour: number) => void;
  onMinuteChange: (minute: number) => void;
};

export function TimeWheelPicker({
  hour,
  hourAccessibilityLabel,
  minute,
  minuteAccessibilityLabel,
  onHourChange,
  onMinuteChange,
}: TimeWheelPickerProps) {
  const reduceMotionEnabled = useReduceMotionEnabled();

  return (
    <View style={styles.picker}>
      <View pointerEvents="none" style={styles.selectionIndicator} />
      <View style={styles.columns}>
        <TimeWheelColumn
          accessibilityLabel={hourAccessibilityLabel}
          count={24}
          onChange={onHourChange}
          reduceMotionEnabled={reduceMotionEnabled}
          testID="reminder-time.hour"
          value={hour}
        />
        <Text aria-hidden style={styles.separator}>
          :
        </Text>
        <TimeWheelColumn
          accessibilityLabel={minuteAccessibilityLabel}
          count={60}
          onChange={onMinuteChange}
          reduceMotionEnabled={reduceMotionEnabled}
          testID="reminder-time.minute"
          value={minute}
        />
      </View>
    </View>
  );
}
