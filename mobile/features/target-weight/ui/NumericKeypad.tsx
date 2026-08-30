import { Pressable, Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';

import { styles } from './NumericKeypad.styles';

const DIGIT_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const;

type NumericKeypadProps = {
  decimalAccessibilityLabel: string;
  deleteAccessibilityLabel: string;
  fonts: LocalizedFontFamilies;
  onDecimalPress: () => void;
  onDeletePress: () => void;
  onDigitPress: (digit: string) => void;
};

export function NumericKeypad({
  decimalAccessibilityLabel,
  deleteAccessibilityLabel,
  fonts,
  onDecimalPress,
  onDeletePress,
  onDigitPress,
}: NumericKeypadProps) {
  return (
    <View style={styles.container}>
      {DIGIT_ROWS.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((digit) => (
            <Pressable
              accessibilityLabel={digit}
              accessibilityRole="button"
              key={digit}
              onPress={() => onDigitPress(digit)}
              style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
              testID={`target-weight.key.${digit}`}
            >
              <Text style={styles.keyLabel}>{digit}</Text>
            </Pressable>
          ))}
        </View>
      ))}

      <View style={styles.row}>
        <Pressable
          accessibilityLabel={decimalAccessibilityLabel}
          accessibilityRole="button"
          onPress={onDecimalPress}
          style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
          testID="target-weight.key.decimal"
        >
          <Text style={styles.keyLabel}>.</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="0"
          accessibilityRole="button"
          onPress={() => onDigitPress('0')}
          style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
          testID="target-weight.key.0"
        >
          <Text style={styles.keyLabel}>0</Text>
        </Pressable>
        <Pressable
          accessibilityLabel={deleteAccessibilityLabel}
          accessibilityRole="button"
          onPress={onDeletePress}
          style={({ pressed }) => [styles.key, styles.backspaceKey, pressed && styles.keyPressed]}
          testID="target-weight.key.delete"
        >
          <Text style={[styles.backspaceLabel, { fontFamily: fonts.medium }]}>⌫</Text>
        </Pressable>
      </View>
    </View>
  );
}
