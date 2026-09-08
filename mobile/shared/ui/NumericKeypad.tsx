import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type NumericKeyValue, numericKeypad } from '@/shared/constants/numericKeypad';
import { NumericKey } from './NumericKey';
import { styles } from './NumericKeypad.styles';

type Props = {
  onKey: (value: NumericKeyValue) => void;
  deleteLabel: string;
  decimalLabel: string;
  disabled?: boolean;
  children?: ReactNode;
};

/** App-wide Figma numeric keyboard. Input validation, persistence and navigation belong to consumers. */
export function NumericKeypad({
  onKey,
  deleteLabel,
  decimalLabel,
  disabled = false,
  children,
}: Props) {
  return (
    <SafeAreaView edges={['bottom']} style={styles.panel} testID="numeric-keypad">
      <View style={styles.keys}>
        {numericKeypad.rows.map((row) => (
          <View key={row[0]} style={styles.row}>
            {row.map((value) => (
              <NumericKey
                key={value}
                value={value}
                disabled={disabled}
                label={value === 'delete' ? deleteLabel : value === '.' ? decimalLabel : value}
                onPress={() => onKey(value)}
              />
            ))}
          </View>
        ))}
      </View>

      {children}
    </SafeAreaView>
  );
}
