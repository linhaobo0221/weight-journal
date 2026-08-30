import { View } from 'react-native';

import { NumericKey } from '@/features/target-weight/ui/NumericKey';
import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';

import { styles } from './NumericKeypad.styles';

const DIGIT_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const;

type NumericKeypadProps = {
  decimalAccessibilityLabel: string;
  deleteAccessibilityLabel: string;
  onDecimalPress: () => void;
  onDeletePress: () => void;
  onDigitPress: (digit: string) => void;
};

export function NumericKeypad({
  decimalAccessibilityLabel,
  deleteAccessibilityLabel,
  onDecimalPress,
  onDeletePress,
  onDigitPress,
}: NumericKeypadProps) {
  const reduceMotionEnabled = useReduceMotionEnabled();

  return (
    <View style={styles.container}>
      {DIGIT_ROWS.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((digit) => (
            <NumericKey
              accessibilityLabel={digit}
              key={digit}
              label={digit}
              onPress={() => onDigitPress(digit)}
              reduceMotionEnabled={reduceMotionEnabled}
              testID={`target-weight.key.${digit}`}
            />
          ))}
        </View>
      ))}

      <View style={styles.row}>
        <NumericKey
          accessibilityLabel={decimalAccessibilityLabel}
          label="."
          onPress={onDecimalPress}
          reduceMotionEnabled={reduceMotionEnabled}
          testID="target-weight.key.decimal"
        />
        <NumericKey
          accessibilityLabel="0"
          label="0"
          onPress={() => onDigitPress('0')}
          reduceMotionEnabled={reduceMotionEnabled}
          testID="target-weight.key.0"
        />
        <NumericKey
          accessibilityLabel={deleteAccessibilityLabel}
          label="⌫"
          onPress={onDeletePress}
          reduceMotionEnabled={reduceMotionEnabled}
          testID="target-weight.key.delete"
          variant="backspace"
        />
      </View>
    </View>
  );
}
